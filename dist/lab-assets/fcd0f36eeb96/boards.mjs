import { compileSketch, executeSketch, initialSketchState, SketchError } from './sketch.mjs';

export const boards = {
  uno: {
    name: 'Arduino Uno R3', mark: 'Uno R3', voltage: 5, adcMax: 5, adcBits: 10,
    pins: { d2: 2, d3: 3, d9: 9, d10: 10, a0: 14, a1: 15 }, analog: ['a0', 'a1'],
    pwm: { d3: 490, d9: 490, d10: 490 }, inputOnly: [], pullup: 30000, outputLimit: .02
  },
  esp32: {
    name: 'ESP32-DevKitC V4', mark: 'ESP32', voltage: 3.3, adcMax: 3.1, adcBits: 12,
    pins: { io23: 23, io19: 19, io18: 18, io21: 21, io32: 32, io34: 34 }, analog: ['io32', 'io34'],
    pwm: { io19: 1000, io18: 1000, io21: 1000 }, inputOnly: ['io34'], pullup: 45000, outputLimit: .012
  }
};
export const boardTypes = Object.keys(boards);
export const boardLimit = 4;
export const boardPins = type => ['g', ...Object.keys(boards[type].pins), 'vcc'];
export const boardPinLabel = (type, pin) => pin === 'g' ? 'GND' : pin === 'vcc' ? (type === 'uno' ? '5V' : '3V3') : pin.toUpperCase();
export const hasBoards = circuit => circuit.components.some(item => Object.hasOwn(boards, item.type));
export const starterSketch = 'void setup() {\n}\n\nvoid loop() {\n}\n';

export function compileBoard(component, text = component.sketch) {
  const aliases = Object.entries(boards[component.type].pins).flatMap(([key, value]) => {
    return [[key.toUpperCase(), value], ...(key.startsWith('io') ? [['GPIO' + value, value]] : [])];
  });
  return compileSketch(text, aliases);
}

export function reconcileBoards(circuit, old, now) {
  const result = new Map();
  for (const item of circuit.components.filter(c => Object.hasOwn(boards, c.type))) {
    if (!item.powered) continue;
    const entry = old.get(item.id);
    if (entry?.type === item.type && entry.source === item.sketch) { result.set(item.id, entry); continue; }
    const state = initialSketchState();
    let program;
    try { program = compileBoard(item); }
    catch (error) {
      if (!(error instanceof SketchError)) throw error;
      state.fault = { code: error.code, line: error.line, detail: error.detail };
    }
    result.set(item.id, { type: item.type, source: item.sketch, boot: now, program, state });
  }
  return result;
}

export const copyBoards = entries => new Map([...entries].map(([id, entry]) => [id, { ...entry, state: structuredClone(entry.state) }]));

const epsilon = 1e-7; // milliseconds
const outputResistance = 25;
const active = pin => pin.mode === 1 && pin.pwm > 0 && pin.pwm < 255;

function pwmPosition(pin, time, beforeEdge) {
  const cycles = (time - pin.origin) / pin.period;
  const phase = cycles - Math.floor(cycles);
  if (phase < 1e-8 || 1 - phase < 1e-8) return !beforeEdge;
  const duty = pin.pwm / 255;
  return Math.abs(phase - duty) < 1e-8 ? beforeEdge : phase < duty;
}

export function boardBiases(component, entry, time, beforeEdge) {
  if (!component.powered) return [];
  const board = boards[component.type];
  const biases = [{ pin: 'vcc', voltage: board.voltage, ohms: 1 }];
  for (const [pin, port] of entry?.state.pins ?? []) {
    if (port.mode === 2) biases.push({ pin, voltage: board.voltage, ohms: board.pullup });
    if (port.mode === 1) {
      const high = active(port) ? pwmPosition(port, time * 1000, beforeEdge) : port.level;
      biases.push({ pin, voltage: high ? board.voltage : 0, ohms: outputResistance, output: true });
    }
  }
  return biases;
}

export function nextBoardEvents(entries, time) {
  const ms = time * 1000;
  let tick = Infinity, edge = Infinity;
  for (const { boot, state } of entries.values()) {
    if (state.fault) continue;
    tick = Math.min(tick, (boot + state.wake) / 1000);
    for (const pin of state.pins.values()) {
      if (!active(pin)) continue;
      const cycle = Math.floor((ms + epsilon - pin.origin) / pin.period);
      const fall = pin.origin + (cycle + pin.pwm / 255) * pin.period;
      const after = fall > ms + epsilon ? fall : pin.origin + (cycle + 1) * pin.period;
      edge = Math.min(edge, after / 1000);
    }
  }
  return { tick, edge };
}

function portApi(name, [number, value], line, id, entry, time, read, changed) {
  const board = boards[entry.type];
  const pin = Object.keys(board.pins).find(key => board.pins[key] === number);
  const invalid = () => { throw new SketchError('pin', line, String(number)); };
  if (!pin) invalid();
  const { pins } = entry.state;
  const port = pins.get(pin);
  if (name === 'pinMode') {
    if (![0, 1, 2].includes(value) || (value !== 0 && board.inputOnly.includes(pin))) invalid();
    if (port?.mode !== value) { pins.set(pin, { mode: value, level: 0 }); changed(); }
    return 0;
  }
  if (name === 'digitalWrite' || name === 'analogWrite') {
    if (port?.mode !== 1 || !Number.isInteger(value)) invalid();
    if (name === 'analogWrite') {
      if (!Object.hasOwn(board.pwm, pin) || value < 0 || value > 255) invalid();
      if (port.pwm === value) return 0;
      pins.set(pin, { mode: 1, level: value === 255, pwm: value, origin: port.origin ?? time, period: 1000 / board.pwm[pin] });
    } else {
      if (![0, 1].includes(value)) invalid();
      if (port.level === value && port.pwm === undefined) return 0;
      pins.set(pin, { mode: 1, level: value });
    }
    changed();
    return 0;
  }
  if (name === 'analogRead' && !board.analog.includes(pin)) invalid();
  const voltage = read().voltageBetween(`${id}:${pin}`, `${id}:g`);
  const label = boardPinLabel(entry.type, pin);
  if (voltage === null) throw new SketchError('floating', line, label);
  if (voltage < -.05 || voltage > board.voltage + .05) throw new SketchError('voltage', line, label);
  if (name === 'analogRead') return Math.max(0, Math.min((1 << board.adcBits) - 1,
    Math.floor(voltage / board.adcMax * (1 << board.adcBits))));
  if (voltage <= board.voltage * .3) return 0;
  if (voltage >= board.voltage * .7) return 1;
  throw new SketchError('threshold', line, label);
}

export function runBoards(entries, time, result, solve) {
  const now = time * 1000;
  let dirty = false;
  const changed = () => { dirty = true; };
  const read = () => {
    if (dirty) { result = solve(); dirty = false; }
    return result;
  };
  for (const [id, entry] of entries) {
    const relative = now - entry.boot;
    if (!entry.state.fault && relative >= entry.state.wake - epsilon) {
      executeSketch(entry.program, entry.state, Math.max(entry.state.wake, relative),
        (name, args, line) => portApi(name, args, line, id, entry, now, read, changed));
      if (entry.state.fault) changed();
    }
  }
  return read();
}
