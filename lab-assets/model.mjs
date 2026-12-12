import { defaultSignal, validSignal } from './signals.mjs';
import { normalizeScope, scopeLeads } from './scope.mjs';
import { coilValid, defaultCoil, inductanceValid } from './magnetic.mjs';
import { boardLimit, boardPins, boardTypes, boards, starterSketch } from './boards.mjs';
import { sketchLimit } from './sketch.mjs';
import { solarDefaults, validInitialSoc, validIrradiance } from './solar-charge.mjs';

export const version = 10;
export const types = {
  battery: ['p', 'n'], resistor: ['a', 'b'], switch: ['a', 'b'], ground: ['g'],
  diode: ['a', 'k'], zener: ['a', 'k'], led: ['a', 'k'], npn: ['b', 'c', 'e'], pnp: ['b', 'c', 'e'],
  capacitor: ['a', 'b'], changeover: ['c', 'a', 'b'], generator: ['p', 'n'],
  inductor: ['a', 'b'], mosfet: ['g', 'd', 's'], relay: ['a', 'b', 'com', 'no', 'nc'],
  opamp: ['plus', 'minus', 'out', 'high', 'low'],
  timer555: ['low', 'trig', 'out', 'reset', 'ctrl', 'thr', 'dis', 'high'],
  not: ['a', 'out', 'high', 'low'], and: ['a', 'b', 'out', 'high', 'low'], or: ['a', 'b', 'out', 'high', 'low'],
  nand: ['a', 'b', 'out', 'high', 'low'], nor: ['a', 'b', 'out', 'high', 'low'], xor: ['a', 'b', 'out', 'high', 'low'],
  regulator: ['high', 'low', 'out'], 'solar-panel': ['p', 'n'], 'solar-charger': ['in', 'out', 'low'], rechargeable: ['p', 'n']
};
for (const type of boardTypes) types[type] = boardPins(type);
export const prefixes = { battery: 'B', resistor: 'R', switch: 'S', ground: 'G', diode: 'D', zener: 'ZD', led: 'LED', npn: 'Q', pnp: 'Q', capacitor: 'C', changeover: 'T', generator: 'FG', inductor: 'L', mosfet: 'M', relay: 'K', uno: 'MCU', esp32: 'MCU',
  opamp: 'U', timer555: 'U', not: 'U', and: 'U', or: 'U', nand: 'U', nor: 'U', xor: 'U', regulator: 'VR',
  'solar-panel': 'PV', 'solar-charger': 'U', rechargeable: 'BAT' };
export const resistanceValid = value => Number.isFinite(value) && value >= 1 && value <= 1e7;
export const capacitanceValid = value => Number.isFinite(value) && value >= 1e-6 && value <= 100000;
export const dcVoltageValid = value => Number.isFinite(value) && value >= .1 && value <= 24;
export const zenerVoltageValid = value => Number.isFinite(value) && value >= 2.4 && value <= 18;
export const changeoverPositions = ['charge', 'discharge'];
export const copy = value => structuredClone(value);
export const uid = () => crypto.randomUUID();
export const meterModes = ['voltage', 'current', 'resistance', 'continuity', 'diode'];
export const meterUnit = mode => mode === 'current' ? 'A' : ['voltage', 'diode'].includes(mode) ? 'V' : 'Ω';
export const meterPorts = ['v-ohm', 'amp'];
export const meterPort = mode => mode === 'current' ? 'amp' : 'v-ohm';
export const emptyMeter = () => ({ mode: 'voltage', port: 'v-ohm', red: null, black: null });

export function emptyCircuit(name) {
  return { version, id: uid(), name, components: [], junctions: [], wires: [], probe: { p: null, n: null }, meter: null, scope: null };
}

export function part(circuit, type, x, y) {
  const prefix = prefixes[type];
  let number = 1;
  while (circuit.components.some(component => component.id === prefix + number)) number++;
  const component = { id: prefix + number, type, x, y, rotation: 0 };
  if (type === 'battery') component.volts = 12;
  if (type === 'solar-panel') component.irradiance = solarDefaults.irradiance;
  if (type === 'rechargeable') component.initialSoc = solarDefaults.initialSoc;
  if (type === 'zener') component.zenerVolts = 5.1;
  if (type === 'resistor') component.ohms = 1000;
  if (type === 'switch') component.closed = true;
  if (Object.hasOwn(boards, type)) Object.assign(component, { powered: true, sketch: starterSketch });
  if (type === 'capacitor') component.microfarads = 1000;
  if (type === 'changeover') component.position = 'charge';
  if (type === 'generator') component.signal = defaultSignal();
  if (type === 'inductor') component.henries = 1;
  if (type === 'relay') Object.assign(component, defaultCoil());
  return component;
}

export const endpoint = (id, pin) => `${id}:${pin}`;
export const junctionKey = id => `@${id}`;
export const endpoints = circuit => [
  ...circuit.components.flatMap(c => types[c.type].map(pin => endpoint(c.id, pin))),
  ...circuit.junctions.map(j => junctionKey(j.id))
];

export function wire(circuit, a, b) {
  if (a === b || circuit.wires.some(w => (w.a === a && w.b === b) || (w.b === a && w.a === b))) return false;
  if (circuit.wires.length >= 1000) return false;
  circuit.wires.push({ id: uid(), a, b });
  return true;
}

export function erase(circuit, kind, id) {
  if (kind === 'wire') { circuit.wires = circuit.wires.filter(w => w.id !== id); return; }
  const keys = kind === 'junction' ? [junctionKey(id)] : endpoints(circuit).filter(key => key.startsWith(`${id}:`));
  circuit[kind === 'junction' ? 'junctions' : 'components'] = circuit[kind === 'junction' ? 'junctions' : 'components'].filter(item => item.id !== id);
  circuit.wires = circuit.wires.filter(w => !keys.includes(w.a) && !keys.includes(w.b));
  if (keys.includes(circuit.probe.p)) circuit.probe.p = null;
  if (keys.includes(circuit.probe.n)) circuit.probe.n = null;
  for (const key of keys) {
    if (circuit.netLabels) delete circuit.netLabels[key];
    if (circuit.testPoints) delete circuit.testPoints[key];
  }
  if (circuit.meter) {
    for (const lead of ['red', 'black']) if (keys.includes(circuit.meter[lead])) circuit.meter[lead] = null;
  }
  if (circuit.scope) for (const lead of scopeLeads) if (keys.includes(circuit.scope[lead])) circuit.scope[lead] = null;
}

const validID = value => typeof value === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(value);
const position = value => Number.isFinite(value) && Math.abs(value) <= 100000;
const unique = values => new Set(values).size === values.length;
const validName = value => typeof value === 'string' && Boolean(value.trim()) && value.length <= 100;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const collection = (value, max) => Array.isArray(value) && value.length <= max && value.every(object);

export function validateCircuit(data) {
  if (!object(data) || ![1, 2, 3, 4, 5, 6, 7, 8, 9, version].includes(data.version)) throw new Error('schema');
  if (!validID(data.id) || !validName(data.name) || !collection(data.components, 200) || !collection(data.junctions, 300) || !collection(data.wires, 1000)) throw new Error('format');
  if (!data.components.every(c => validID(c.id) && Object.hasOwn(types, c.type) && position(c.x) && position(c.y) && [0, 90, 180, 270].includes(c.rotation))) throw new Error('component');
  if (!unique(data.components.map(c => c.id)) || !unique(data.junctions.map(j => j.id)) || !unique(data.wires.map(w => w.id))) throw new Error('duplicate');
  if (!data.components.every(c => c.type !== 'resistor' || resistanceValid(c.ohms))) throw new Error('resistance');
  if (!data.components.every(c => c.diodeModel === undefined || (c.type==='diode' && object(c.diodeModel)
    && Object.keys(c.diodeModel).length===2 && Number.isFinite(c.diodeModel.kneeV) && c.diodeModel.kneeV>=.05 && c.diodeModel.kneeV<=3
    && Number.isFinite(c.diodeModel.seriesOhm) && c.diodeModel.seriesOhm>=.001 && c.diodeModel.seriesOhm<=100))) throw Error('component');
  if (!data.components.every(c => c.opampModel === undefined || (c.type === 'opamp' && ['ideal','rail'].includes(c.opampModel)))) throw new Error('component');
  if (!data.components.every(c => c.type !== 'battery' || (data.version < 10 && c.volts === undefined) || dcVoltageValid(c.volts))) throw new Error('voltage');
  if (!data.components.every(c => (c.type !== 'solar-panel' || validIrradiance(c.irradiance)) &&
    (c.type !== 'rechargeable' || validInitialSoc(c.initialSoc)))) throw new Error('solar-settings');
  if (!data.components.every(c => c.type !== 'zener' || (data.version >= 10 && zenerVoltageValid(c.zenerVolts)))) throw new Error('zener');
  if (!data.components.every(c => c.type !== 'switch' || typeof c.closed === 'boolean')) throw new Error('component');
  if (!data.components.every(c => c.type !== 'capacitor' || capacitanceValid(c.microfarads))) throw new Error('capacitance');
  if (!data.components.every(c => c.type !== 'changeover' || changeoverPositions.includes(c.position))) throw new Error('component');
  if (!data.components.every(c => c.type !== 'generator' || validSignal(c.signal))) throw new Error('signal');
  if (!data.components.every(c => c.type !== 'inductor' || inductanceValid(c.henries))) throw new Error('inductance');
  if (!data.components.every(c => c.type !== 'relay' || coilValid(c))) throw new Error('coil');
  if (!data.components.every(c => !Object.hasOwn(boards, c.type)
    || (data.version >= 9 && typeof c.powered === 'boolean' && typeof c.sketch === 'string' && c.sketch.length <= sketchLimit))) throw new Error('sketch');
  if (data.components.filter(c => Object.hasOwn(boards, c.type)).length > boardLimit) throw new Error('board-limit');
  if (!data.junctions.every(j => validID(j.id) && position(j.x) && position(j.y))) throw new Error('junction');
  const keys = new Set(endpoints(data));
  // Annotations refer to stable terminal IDs and never create connections.
  const markings = {};
  for (const field of ['netLabels', 'testPoints']) {
    if (data[field] === undefined) continue;
    if (!object(data[field]) || !Object.entries(data[field]).every(([key, value]) =>
      keys.has(key) && typeof value === 'string' && /^[\p{L}\p{N} ._+\-/#]{1,24}$/u.test(value) && value.trim())) {
      throw new Error('terminal');
    }
    markings[field] = { ...data[field] };
  }
  if (!data.wires.every(w => validID(w.id) && keys.has(w.a) && keys.has(w.b) && w.a !== w.b)) throw new Error('terminal');
  if (!unique(data.wires.map(w => [w.a, w.b].sort().join('|')))) throw new Error('duplicate');
  if (!object(data.probe) || ![data.probe.p, data.probe.n].every(key => key === null || keys.has(key))) throw new Error('terminal');
  let meter = null;
  if (data.version >= 2 && data.meter != null) {
    if (!object(data.meter)) throw new Error('meter');
    const { mode, port, red, black } = data.meter;
    if (!meterModes.includes(mode) || !meterPorts.includes(port)) throw new Error('meter');
    if (![red, black].every(key => key === null || keys.has(key))) throw new Error('terminal');
    meter = { mode, port, red, black };
  }
  return {
    version, id: data.id, name: data.name.trim(), ...markings,
    components: data.components.map(({ id, type, x, y, rotation, volts, zenerVolts, ohms, closed, microfarads, position, signal, henries, coilOhms, pickup, dropout, powered, sketch, irradiance, initialSoc, opampModel, diodeModel }) => ({
      id, type, x, y, rotation,
      ...(diodeModel ? {diodeModel:{...diodeModel}} : {}),
      ...(type === 'battery' ? { volts: volts ?? 12 } : {}),
      ...(type === 'solar-panel' ? { irradiance } : {}),
      ...(type === 'rechargeable' ? { initialSoc } : {}),
      ...(type === 'zener' ? { zenerVolts } : {}),
      ...(type === 'resistor' ? { ohms } : {}),
      ...(type === 'opamp' && opampModel ? { opampModel } : {}),
      ...(type === 'switch' ? { closed } : {}),
      ...(type === 'capacitor' ? { microfarads } : {}),
      ...(type === 'changeover' ? { position } : {}),
      ...(type === 'generator' ? { signal: Object.fromEntries(Object.keys(defaultSignal()).map(key => [key, signal[key]])) } : {}),
      ...(type === 'inductor' ? { henries } : {}),
      ...(type === 'relay' ? { henries, coilOhms, pickup, dropout } : {}),
      ...(Object.hasOwn(boards, type) ? { powered, sketch } : {})
    })),
    junctions: data.junctions.map(({ id, x, y }) => ({ id, x, y })),
    wires: data.wires.map(({ id, a, b }) => ({ id, a, b })),
    probe: { p: data.probe.p, n: data.probe.n }, meter, scope: normalizeScope(data.scope, keys)
  };
}

export function importCircuit(text) {
  if (typeof text !== 'string' || text.length > 1_000_000) throw new Error('format');
  let value;
  try { value = JSON.parse(text); } catch { throw new Error('json'); }
  return validateCircuit(value);
}

export const exportCircuit = circuit => JSON.stringify(validateCircuit(circuit), null, 2);

const storageKey = 'ecschema.circuits.v10';
const previousStorageKeys = ['ecschema.circuits.v9', 'ecschema.circuits.v8', 'ecschema.circuits.v7', 'ecschema.circuits.v6', 'ecschema.circuits.v5', 'ecschema.circuits.v4', 'ecschema.circuits.v3', 'ecschema.circuits.v2', 'ecschema.circuits.v1'];
export function readSaved(storage) {
  const saved = [storageKey, ...previousStorageKeys].map(key => storage.getItem(key)).find(value => value != null);
  const data = JSON.parse(saved ?? '[]');
  if (!Array.isArray(data)) throw new Error('format');
  return data.flatMap(item => {
    try { return [validateCircuit(item)]; } catch { return []; }
  });
}

export function saveCircuit(storage, circuit) {
  const clean = validateCircuit(circuit);
  storage.setItem(storageKey, JSON.stringify([clean, ...readSaved(storage).filter(item => item.id !== clean.id)]));
  return clean;
}

export function deleteSaved(storage, id) {
  storage.setItem(storageKey, JSON.stringify(readSaved(storage).filter(item => item.id !== id)));
}
