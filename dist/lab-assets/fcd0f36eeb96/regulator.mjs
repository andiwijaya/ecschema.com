export const regulator = { voltage: 12, headroom: 2, outputOhms: .1, limit: .1, maxInput: 24 };
const tolerance = 1e-8;

export function regulatorReading(pins, difference, previous) {
  const supply = difference(pins.high, pins.low);
  const input = supply !== null && supply >= -tolerance && supply <= regulator.maxInput + tolerance;
  if (!input) return { region: 'unpowered', supply };
  const target = Math.max(0, Math.min(regulator.voltage, supply - regulator.headroom));
  if (supply <= regulator.headroom) return { region: 'low-input', supply, target };
  const output = difference(pins.out, pins.low);
  const demand = output === null ? 0 : (target - output) / regulator.outputOhms;
  const voltageMode = supply < regulator.voltage + regulator.headroom ? 'dropout' : 'regulation';
  // Solve the voltage branch once in its current headroom regime before
  // judging demand. A provisional output from a different regime can imply
  // the wrong direction or current at the transition.
  let region = voltageMode;
  if (previous === voltageMode) {
    if (demand < -tolerance) region = 'reverse-blocked';
    else if (demand > regulator.limit + tolerance) region = 'current-limit';
  } else if (previous === 'reverse-blocked' && demand < -tolerance) region = previous;
  else if (previous === 'current-limit' && demand >= regulator.limit - tolerance) region = previous;
  return { region, supply, target };
}

// The pass element draws output current from IN. GND senses the setpoint.
export function regulatorBranch(region) {
  const g = 1 / regulator.outputOhms;
  const path = { from: 'out', to: 'high', connected: true };
  if (region === 'regulation') return { ...path, reference: 'low', gain: g, bias: -regulator.voltage * g };
  if (region === 'dropout') return { ...path, gain: g, bias: regulator.headroom * g };
  if (region === 'current-limit') return { ...path, reference: 'low', gain: 0, bias: -regulator.limit };
  return { ...path, reference: 'low', gain: 1e-12, connected: false };
}
