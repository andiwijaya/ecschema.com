export const solarTypes = ['solar-panel', 'solar-charger', 'rechargeable'];
export const solarDefaults = Object.freeze({
  irradiance: 1000, initialSoc: 0.9, capacity: 2, internalResistance: 0.2,
  chargeCurrent: 0.5, regulationVoltage: 4.2, terminationCurrent: 0.05,
  outputLimit: 0.8, efficiency: 0.9, rechargeSoc: 0.95, minimumSoc: 0.1
});
export const solarSpeeds = [1, 60, 600];
const ocv = [[0, 3], [0.2, 3.45], [0.5, 3.72], [0.8, 3.98], [1, 4.19]];
const tolerance = 1e-10;

export const hasSolarCharge = circuit => circuit.components.some(({ type }) => solarTypes.includes(type));
export const validIrradiance = value => Number.isFinite(value) && value >= 0 && value <= 1000;
export const validInitialSoc = value => Number.isFinite(value) && value >= solarDefaults.minimumSoc && value <= 1;

export function pvCurve(irradiance) {
  const level = irradiance / 1000;
  return { openVoltage: level ? 7.2 : 0, peakVoltage: level ? 6 : 0,
    shortCurrent: 0.55 * level, peakCurrent: 0.5 * level, peakPower: 3 * level };
}

export function pvOperatingPoint(curve, watts) {
  const { openVoltage, peakVoltage, peakCurrent, peakPower } = curve;
  if (watts <= 0 || peakPower === 0) return { voltage: openVoltage, current: 0 };
  const power = Math.min(watts, peakPower);
  const discriminant = openVoltage ** 2 - 4 * power * (openVoltage - peakVoltage) / peakCurrent;
  const voltage = (openVoltage + Math.sqrt(discriminant)) / 2;
  return { voltage, current: power / voltage };
}

export function batteryOcv(soc) {
  const charge = Math.min(1, Math.max(0, soc));
  const index = ocv.findIndex(([at]) => at >= charge);
  if (index === 0) return ocv[0][1];
  const [start, low] = ocv[index - 1];
  const [end, high] = ocv[index];
  return low + (high - low) * (charge - start) / (end - start);
}

export function initialSolarCharge(soc = solarDefaults.initialSoc) {
  return { soc, full: soc === 1, light: false, seconds: 0 };
}

export function solveSolarOperatingPoint(config, state, loadOhms) {
  const { internalResistance: r, chargeCurrent, regulationVoltage, outputLimit, efficiency, rechargeSoc } = solarDefaults;
  const curve = pvCurve(config.irradiance);
  const restVoltage = batteryOcv(state.soc);
  const load = 1 / loadOhms;
  const divisor = 1 + r * load;
  const light = config.irradiance >= (state.light ? 15 : 20) && curve.peakVoltage - restVoltage > 0.2;
  const full = state.full && !(state.soc <= rechargeSoc && light);
  const dcLimit = curve.peakPower * efficiency;
  const cc = chargeCurrent + load * (restVoltage + r * chargeCurrent);
  const cv = (regulationVoltage - restVoltage) / r + load * regulationVoltage;
  const available = 2 * divisor * dcLimit / (restVoltage + Math.sqrt(restVoltage ** 2 + 4 * r * divisor * dcLimit));
  let mode = 'light';
  let outputCurrent = 0;
  if (full) mode = 'full';
  else if (light) {
    outputCurrent = Math.max(0, Math.min(cc, cv, available, outputLimit));
    if (Math.abs(outputCurrent - cv) <= tolerance) mode = 'cv';
    else if (Math.abs(outputCurrent - cc) <= tolerance) mode = 'cc';
    else mode = available <= outputLimit ? 'limited' : 'output-limit';
  }
  const voltage = (restVoltage + r * outputCurrent) / divisor;
  const loadCurrent = voltage * load;
  const batteryCurrent = outputCurrent - loadCurrent;
  const outputPower = voltage * outputCurrent;
  const inputPower = outputPower / efficiency;
  const panel = pvOperatingPoint(curve, inputPower);
  return { mode, light, full, voltage, panelVoltage: panel.voltage, panelCurrent: panel.current,
    inputPower, outputPower, loss: inputPower - outputPower, outputCurrent, loadCurrent, batteryCurrent,
    peakPower: curve.peakPower };
}

export function advanceSolarCharge(config, previous, loadOhms, seconds) {
  const { capacity, rechargeSoc, minimumSoc, terminationCurrent } = solarDefaults;
  const coulombs = capacity * 3600;
  const events = [];
  let state = { ...previous };
  let result = solveSolarOperatingPoint(config, state, loadOhms);
  let remaining = seconds;
  let exhausted = false;
  while (remaining > tolerance) {
    if (state.soc <= minimumSoc && result.batteryCurrent < 0) { exhausted = true; break; }
    state = { ...state, light: result.light, full: result.full };
    const dt = Math.min(1, remaining);
    const first = result.batteryCurrent;
    const estimated = state.soc + first * dt / coulombs;
    const beforeRecharge = state.full && result.light && state.soc > rechargeSoc;
    const sampleSoc = beforeRecharge ? Math.max(estimated, rechargeSoc + tolerance) : estimated;
    const last = solveSolarOperatingPoint(config, { ...state, soc: sampleSoc }, loadOhms).batteryCurrent;
    const delta = (first + last) * dt / (2 * coulombs);
    const lowerBoundary = beforeRecharge ? rechargeSoc : minimumSoc;
    const boundary = delta > 0 ? 1 : lowerBoundary;
    const fraction = delta === 0 ? 1 : Math.max(0, Math.min(1, (boundary - state.soc) / delta));
    const elapsed = dt * fraction;
    const nextSoc = fraction < 1 ? boundary : Math.min(1, Math.max(minimumSoc, state.soc + delta));
    const next = { ...state, soc: nextSoc, seconds: state.seconds + elapsed };
    const nextResult = solveSolarOperatingPoint(config, next, loadOhms);
    const cvEnd = nextResult.mode === 'cv' && nextResult.batteryCurrent > 0 &&
      nextResult.batteryCurrent <= terminationCurrent + tolerance;
    if (!state.full && (nextSoc >= 1 || cvEnd)) {
      next.soc = 1;
      next.full = true;
      events.push({ kind: 'full', seconds: next.seconds, soc: next.soc });
    }
    if (state.full && !nextResult.full) events.push({ kind: 'recharge', seconds: next.seconds, soc: next.soc });
    const priorMode = result.mode;
    result = next.full !== nextResult.full ? solveSolarOperatingPoint(config, next, loadOhms) : nextResult;
    if (result.mode === 'cv' && priorMode !== 'cv') events.push({ kind: 'cv', seconds: next.seconds, soc: next.soc });
    state = { ...next, light: result.light, full: result.full };
    remaining -= elapsed;
  }
  return { state, result, events, exhausted };
}
