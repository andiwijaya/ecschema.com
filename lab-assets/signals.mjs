export const waveforms = ['sine', 'square', 'triangle'];
export const signalLimits = { frequency: [.1, 50], amplitude: [.1, 48], offset: [-24, 24], duty: [5, 95] };
export const defaultSignal = () => ({ waveform: 'sine', frequency: 10, amplitude: 4, offset: 0, duty: 50 });
const edgeTolerance = 1e-9;

export function validSignal(signal) {
  return Boolean(signal && waveforms.includes(signal.waveform) && Object.entries(signalLimits).every(([key, [min, max]]) =>
    Number.isFinite(signal[key]) && signal[key] >= min && signal[key] <= max));
}

export function signalVoltage(signal, time, beforeEdge = false) {
  if (signal.overrideWave) return generator(signal.overrideWave,time,beforeEdge);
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
  if (signal.overrideWave) {
    const input=signal.overrideWave,shift=input.phase/360/input.frequency;
    if (!['pulse','square'].includes(input.waveform))return Infinity;
    return nextSquareEdge({...input,waveform:'square'},after+shift)-shift;
  }
  if (signal.waveform !== 'square') return Infinity;
  const cycles = after * signal.frequency;
  const start = Math.floor(cycles + edgeTolerance);
  const fall = start + signal.duty / 100;
  return (fall > cycles + edgeTolerance ? fall : start + 1) / signal.frequency;
}

// A bench drive is attached to the solver copy and never to the stored document.
export function generator(o,time,beforeEdge=false){
  const shifted=time+o.phase/360/o.frequency;
  const mod=Math.sin(2*Math.PI*o.modHz*time),theta=2*Math.PI*o.frequency*shifted;
  let v;
  if(o.waveform==='am')v=(1+o.depth*mod)*Math.sin(theta);
  else if(o.waveform==='fm')v=Math.sin(theta+o.frequency*o.depth/o.modHz*mod);
  else if(o.waveform==='pair')v=Math.sin(theta)+o.depth*mod;
  else if(o.waveform==='pulse')return signalVoltage({...o,waveform:'square'},shifted,beforeEdge);
  else return signalVoltage(o,shifted,beforeEdge);
  return o.offset+o.amplitude*v/2;
}
