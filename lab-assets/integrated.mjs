import { regulatorBranch, regulatorReading } from './regulator.mjs';

export const logicTypes = ['not', 'and', 'or', 'nand', 'nor', 'xor'];
export const integratedTypes = ['opamp', 'timer555', ...logicTypes, 'regulator'];
export const outputOhms = .05;
export const outputCurrentLimit = .1;
export const opampGain = 100000;
// Generic teaching model, independent of any manufacturer or part number.
export const railSpec = Object.freeze({ idle: .001, limit: .04, headroom: .2, ohms: 2, poleHz: 1 });
export function railDriver(previous, dt) {
  const alpha = Number.isFinite(previous) ? dt / (dt + 1 / (2*Math.PI*railSpec.poleHz)) : 1;
  return { controlGain: alpha * opampGain, history: (1-alpha)*(previous ?? 0) };
}

function railBranches(mode, driver) {
  const [state, sign] = mode.split(':');
  const supply = { from:'high', to:'low', gain:0, bias:railSpec.idle, connected:true };
  const output = { from:'out', to:sign==='sink' ? 'low' : 'high', connected:true };
  if (state === 'limit') {
    return [supply, {...output,gain:0,bias:sign==='sink'?railSpec.limit:-railSpec.limit}];
  }
  // Draw positive load current from V+, and return sinking current to V-.
  // The control voltage reference is independent of the power pin.
  const linear = state==='linear', high = state==='output-high';
  const offset = linear ? driver.history : high ? -railSpec.headroom : railSpec.headroom;
  return [supply,{...output, reference:high?'high':'low', gain:1/railSpec.ohms,
    bias:-offset/railSpec.ohms, dependent:linear, controlGain:driver.controlGain}];
}
export const supplyRanges = { opamp: [3, 18], timer555: [4.5, 16], logic: [3, 18] };
export const initialTimer = () => ({ high: false, armed: true });

export function icBranches(type, region, dischargeLimited = false, driver = null) {
  if (driver && !['unpowered','undefined-input'].includes(region)) return railBranches(region,driver);
  if (type === 'regulator') return [regulatorBranch(region)];
  const drives = ['output-low', 'output-high', 'linear', 'reset-low'].includes(region);
  const branches = [{ from: 'out', to: region === 'output-high' ? 'high' : 'low',
    gain: drives ? 1 / outputOhms : 1e-12, dependent: region === 'linear', connected: drives }];
  if (type === 'timer555') {
    const discharges = region === 'output-low' || region === 'reset-low';
    branches.push(
      { from: 'high', to: 'ctrl', gain: 1 / 5000, connected: true },
      { from: 'ctrl', to: 'low', gain: 1 / 10000, connected: true },
      { from: 'dis', to: 'low', gain: discharges ? dischargeLimited ? 1e-6 : 100 : 1e-12,
        bias: discharges && dischargeLimited ? outputCurrentLimit - 1e-9 : 0, connected: discharges }
    );
  }
  return branches;
}

export function logicOutput(type, a, b) {
  switch (type) {
    case 'not': return !a;
    case 'and': return a && b;
    case 'or': return a || b;
    case 'nand': return !(a && b);
    case 'nor': return !(a || b);
    case 'xor': return a !== b;
  }
}

const band = (value, supply, low, high) => value === null ? null
  : value <= supply * low + 1e-9 ? false : value >= supply * high - 1e-9 ? true : null;

export function integratedReading(device, difference, previous) {
  const { type, pins: p } = device;
  if (type === 'regulator') return regulatorReading(p, difference, previous);
  const voltage = node => difference(node, p.low);
  const supply = voltage(p.high);
  const range = supplyRanges[type] ?? supplyRanges.logic;
  if (supply === null || supply < range[0] - 1e-9 || supply > range[1] + 1e-9) {
    return { region: 'unpowered', supply };
  }
  if (type === 'opamp') {
    const positive = voltage(p.plus), negative = voltage(p.minus);
    if (positive === null || negative === null) return { region: 'undefined-input', supply, positive, negative };
    if (device.driver) {
      const { controlGain, history } = device.driver;
      const raw = (positive-negative)*controlGain + history;
      const upper = supply-railSpec.headroom;
      const driveVoltage = Math.max(railSpec.headroom,Math.min(upper,raw));
      const requested = (driveVoltage-voltage(p.out))/railSpec.ohms;
      const region = raw < railSpec.headroom ? 'output-low' : raw > upper ? 'output-high' : 'linear';
      const currentLimited = Math.abs(requested) > railSpec.limit + 1e-9;
      const sign = requested < -1e-9 ? 'sink' : 'source';
      return {region, driverMode:(currentLimited?'limit':region)+':'+sign, supply, positive, negative, driveVoltage, currentLimited};
    }
    const command = (positive - negative) * opampGain;
    return { region: command < -1e-7 ? 'output-low' : command > supply + 1e-7 ? 'output-high' : 'linear', supply, positive, negative };
  }
  if (type === 'timer555') {
    const trigger = voltage(p.trig), threshold = voltage(p.thr), control = voltage(p.ctrl), reset = voltage(p.reset);
    const resetHigh = band(reset, supply, .2, .3);
    const validControl = control !== null && control > 0 && control < supply;
    const triggerLow = trigger === null || !validControl ? null : trigger <= control / 2 + 1e-9;
    const thresholdHigh = threshold === null || !validControl ? null : threshold >= control - 1e-9;
    const enabled = resetHigh === true && triggerLow !== null && thresholdHigh !== null;
    const region = resetHigh === false ? 'reset-low'
      : !enabled ? 'undefined-input' : device.timer.high ? 'output-high' : 'output-low';
    const dischargeLimited = (region === 'output-low' || region === 'reset-low')
      && (voltage(p.dis) ?? 0) > outputCurrentLimit / 100 + 1e-10;
    return { region, supply, trigger, threshold, control, reset, enabled, triggerLow, thresholdHigh, dischargeLimited };
  }
  const inputA = band(voltage(p.a), supply, .3, .7);
  const inputB = type === 'not' ? false : band(voltage(p.b), supply, .3, .7);
  const region = inputA === null || inputB === null ? 'undefined-input' : logicOutput(type, inputA, inputB) ? 'output-high' : 'output-low';
  return { region, supply, inputA, inputB };
}

export function timerTransitions(timers, readings, states) {
  return timers.flatMap(({ id }) => {
    const part = readings.get(id);
    const previous = states.get(id) ?? initialTimer();
    const low = part?.triggerLow;
    const next = part?.enabled
      ? { high: !part.thresholdHigh && (previous.high || (low && previous.armed)), armed: !low }
      : { high: false, armed: low !== true };
    return previous.high !== next.high || previous.armed !== next.armed ? [{ id, state: next }] : [];
  });
}
