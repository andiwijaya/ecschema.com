export const waveforms = ['sine', 'square', 'triangle'];
export const signalLimits = { frequency: [.1, 50], amplitude: [.1, 48], offset: [-24, 24], duty: [5, 95] };
export const defaultSignal = () => ({ waveform: 'sine', frequency: 10, amplitude: 4, offset: 0, duty: 50 });
const edgeTolerance = 1e-9;

export function validSignal(signal) {
  return Boolean(signal && waveforms.includes(signal.waveform) && Object.entries(signalLimits).every(([key, [min, max]]) =>
    Number.isFinite(signal[key]) && signal[key] >= min && signal[key] <= max));
}

export function signalVoltage(signal, time, beforeEdge = false) {
  const cycles = time * signal.frequency;
  const phase = cycles - Math.floor(cycles);
  let wave;
  if (signal.waveform === 'square') {
    const duty = signal.duty / 100;
    if (phase < edgeTolerance || 1 - phase < edgeTolerance) wave = beforeEdge ? -1 : 1;
    else if (Math.abs(phase - duty) < edgeTolerance) wave = beforeEdge ? 1 : -1;
    else wave = phase < duty ? 1 : -1;
  } else if (signal.waveform === 'triangle') wave = 1 - 4 * Math.abs(phase - .5);
  else wave = Math.sin(2 * Math.PI * phase);
  return signal.offset + signal.amplitude * wave / 2;
}

export function nextSquareEdge(signal, after) {
  if (signal.waveform !== 'square') return Infinity;
  const cycles = after * signal.frequency;
  const start = Math.floor(cycles + edgeTolerance);
  const fall = start + signal.duty / 100;
  return (fall > cycles + edgeTolerance ? fall : start + 1) / signal.frequency;
}
