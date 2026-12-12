import { endpoint, junctionKey, meterUnit } from './model.mjs';
import { planPaths } from './net-routing.mjs';
import { magneticStrings, meterStrings } from './strings.mjs';
import { scopeLeads } from './scope.mjs';
import { integratedTypes, logicTypes } from './integrated.mjs';
import { boardPinLabel, boardTypes, boards } from './boards.mjs';

const svgNS = 'http://www.w3.org/2000/svg';
export const svg = (tag, attributes = {}, content) => {
  const element = document.createElementNS(svgNS, tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  if (content !== undefined) element.textContent = content;
  return element;
};

const pinOffsets = {
  battery: { p: [-48, 0], n: [48, 0] },
  rechargeable: { p: [-48, 0], n: [48, 0] },
  'solar-panel': { p: [-48, 0], n: [48, 0] },
  'solar-charger': { in: [-65, 0], out: [65, 0], low: [0, 60] },
  generator: { p: [-48, 0], n: [48, 0] },
  resistor: { a: [-48, 0], b: [48, 0] },
  switch: { a: [-48, 0], b: [48, 0] },
  capacitor: { a: [-48, 0], b: [48, 0] },
  inductor: { a: [-48, 0], b: [48, 0] },
  mosfet: { g: [-48, 0], d: [26, -48, 0, -1], s: [26, 48, 0, 1] },
  relay: { a: [-50, -62, 0, -1], b: [-50, 62, 0, 1], com: [54, -62, 0, -1], no: [28, 62, 0, 1], nc: [80, 62, 0, 1] },
  changeover: { a: [-48, -28, -1, 0], b: [-48, 28, -1, 0], c: [48, 0] },
  ground: { g: [0, -30] },
  diode: { a: [-48, 0], k: [48, 0] },
  zener: { a: [-48, 0], k: [48, 0] },
  led: { a: [-48, 0], k: [48, 0] },
  npn: { b: [-48, 0], c: [28, -55, 0, -1], e: [28, 55, 0, 1] },
  pnp: { b: [-48, 0], c: [28, 55, 0, 1], e: [28, -55, 0, -1] },
  opamp: { plus: [-62, -24, -1, 0], minus: [-62, 24, -1, 0], out: [68, 0], high: [0, -67], low: [0, 67] },
  regulator: { high: [-58, 0], out: [58, 0], low: [0, 60] },
  timer555: {
    reset: [-74, -69, -1, 0], trig: [-74, -23, -1, 0], thr: [-74, 23, -1, 0], ctrl: [-74, 69, -1, 0],
    high: [74, -69, 1, 0], dis: [74, -23, 1, 0], out: [74, 23, 1, 0], low: [74, 69, 1, 0]
  },
  ...Object.fromEntries(logicTypes.map(type => [type, {
    a: [-56, type === 'not' ? 0 : -23, -1, 0],
    ...(type === 'not' ? {} : { b: [-56, 23, -1, 0] }),
    out: [56, 0], high: [0, -63], low: [0, 63]
  }]))
};
for (const type of boardTypes) {
  const [input, second, output, third, analog, extra] = Object.keys(boards[type].pins);
  const left = ['g', input, second, type === 'esp32' ? extra : analog];
  const right = ['vcc', output, third, type === 'esp32' ? analog : extra];
  pinOffsets[type] = Object.fromEntries([left, right].flatMap((pins, column) => {
    const side = column ? 1 : -1;
    return pins.map((pin, row) => [pin, [82 * side, -63 + row * 42, side, 0]]);
  }));
}

export const icPinNames = {
  opamp: { plus: '+', minus: '−', out: 'OUT', high: 'V+', low: 'V−' },
  regulator: { high: 'IN', low: 'GND', out: 'OUT' },
  timer555: { low: '1 GND', trig: '2 TRIG', out: '3 OUT', reset: '4 RESET', ctrl: '5 CTRL', thr: '6 THR', dis: '7 DIS', high: '8 VCC' },
  logic: { a: 'A', b: 'B', out: 'OUT', high: 'VCC', low: 'GND' }
};

function offsets(x, y, rotation) {
  switch (rotation) {
    case 90: return [-y, x];
    case 180: return [-x, -y];
    case 270: return [y, -x];
    default: return [x, y];
  }
}

export function layout(circuit) {
  const points = new Map();
  for (const c of circuit.components) {
    for (const [pin, [x, y, outwardX = Math.sign(x), outwardY = Math.sign(y)]] of Object.entries(pinOffsets[c.type])) {
      const [dx, dy] = offsets(x, y, c.rotation);
      const [ox, oy] = offsets(outwardX, outwardY, c.rotation);
      const direction = { x: ox, y: oy };
      points.set(endpoint(c.id, pin), { x: c.x + dx, y: c.y + dy, direction, owner: c, pin });
    }
  }
  for (const j of circuit.junctions) points.set(junctionKey(j.id), { ...j, junction: j });
  return points;
}

export function circuitBounds(circuit) {
  const points = [...layout(circuit).values(), ...circuit.components];
  if (!points.length) return { x: 0, y: 0, width: 760, height: 420 };
  const minX = Math.min(...points.map(p => p.x)) - 85;
  const minY = Math.min(...points.map(p => p.y)) - 68;
  const maxX = Math.max(...points.map(p => p.x)) + 85;
  const maxY = Math.max(...points.map(p => p.y)) + 68;
  const width = Math.max(250, maxX - minX);
  const height = Math.max(200, maxY - minY);
  return { x: (minX + maxX - width) / 2, y: (minY + maxY - height) / 2, width, height };
}

const perpendicular = (a, b) => Math.abs(a.x - b.x) > Math.abs(a.y - b.y);
const aligned = (a, b) => a.x === b.x || a.y === b.y;
const samePoint = (a, b) => a.x === b.x && a.y === b.y;
const distance = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

function orthogonal(a, b) {
  if (a.x === b.x || a.y === b.y) return [a, b];
  const middle = perpendicular(a, b) ? (a.x + b.x) / 2 : (a.y + b.y) / 2;
  return perpendicular(a, b)
    ? [a, { x: middle, y: a.y }, { x: middle, y: b.y }, b]
    : [a, { x: a.x, y: middle }, { x: b.x, y: middle }, b];
}

const faces = (a, b, direction = a.direction) => !direction || (b.x - a.x) * direction.x + (b.y - a.y) * direction.y >= 0;

function compress(line) {
  const result = [];
  for (const point of line) {
    const previous = result.at(-1);
    if (previous && samePoint(previous, point)) continue;
    const first = result.at(-2);
    if (first && aligned(first, previous) && aligned(previous, point) && distance(first, previous) + distance(previous, point) === distance(first, point) && aligned(first, point)) result.pop();
    result.push(point);
  }
  return result;
}

export function route(a, b) {
  if (!a.direction && !b.direction) return orthogonal(a, b);
  if (aligned(a, b) && faces(a, b) && faces(b, a)) return [a, b];
  const extension = Math.min(16, Math.max(7, distance(a, b) / 4));
  const stub = point => point.direction ? { x: point.x + point.direction.x * extension, y: point.y + point.direction.y * extension } : point;
  const start = stub(a), end = stub(b);
  const lanesX = [Math.min(start.x, end.x) - 31, Math.max(start.x, end.x) + 31];
  const lanesY = [Math.min(start.y, end.y) - 31, Math.max(start.y, end.y) + 31];
  const candidates = [
    orthogonal(start, end),
    [start, { x: start.x, y: end.y }, end],
    [start, { x: end.x, y: start.y }, end],
    ...lanesX.map(x => [start, { x, y: start.y }, { x, y: end.y }, end]),
    ...lanesY.map(y => [start, { x: start.x, y }, { x: end.x, y }, end])
  ];
  let shortest;
  let minimum = Infinity;
  for (const candidate of candidates) {
    const line = compress(candidate);
    if (line.length > 1 && (!faces(start, line[1], a.direction) || !faces(end, line.at(-2), b.direction))) continue;
    const complete = compress([a, ...line, b]);
    const cost = complete.slice(1).reduce((sum, point, i) => sum + distance(complete[i], point) + 6, 0);
    if (cost < minimum) { shortest = complete; minimum = cost; }
  }
  return shortest ?? [a, ...orthogonal(start, end), b];
}

export const wirePaths = (circuit, points = layout(circuit)) => planPaths(circuit, points, route);

export function closestPoint(line, point) {
  let closest;
  let distance = Infinity;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i];
    const limit = (value, x, y) => Math.max(Math.min(x, y), Math.min(value, Math.max(x, y)));
    const next = { x: limit(point.x, a.x, b.x), y: limit(point.y, a.y, b.y) };
    const gap = Math.hypot(point.x - next.x, point.y - next.y);
    if (gap < distance) { closest = next; distance = gap; }
  }
  return closest;
}

const path = (d, className = 'symbol-path') => svg('path', { d, class: className });
const nodeTitle = (group, text) => group.append(svg('title', {}, text));
const button = (tag, options, title) => {
  const element = svg(tag, { ...options, tabindex: '0', role: 'button', 'aria-label': title });
  nodeTitle(element, title);
  return element;
};
const dPath = line => line.map(({ x, y }, i) => `${i ? 'L' : 'M'} ${x} ${y}`).join(' ');
const formats = new Map();

function currentArrow(line, current) {
  let longest = [line[0], line[1]];
  const length = ([a, b]) => Math.hypot(a.x - b.x, a.y - b.y);
  for (let i = 2; i < line.length; i++) {
    const candidate = [line[i - 1], line[i]];
    if (length(candidate) > length(longest)) longest = candidate;
  }
  if (length(longest) < 28) return null;
  const [a, b] = longest;
  const angle = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + (current < 0 ? 180 : 0);
  return svg('path', { d: 'M -6 -4 L 6 0 L -6 4 Z', class: 'flow-arrow', transform: `translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2}) rotate(${angle})` });
}

function drawSymbol(c) {
  const group = svg('g', { transform: `rotate(${c.rotation})` });
  if (c.type === 'battery' || c.type === 'rechargeable') {
    group.append(path('M -48 0 H -8 M 8 0 H 48 M -8 -18 V 18 M 8 -11 V 11'));
    if (c.type === 'rechargeable') group.append(path('M -25 21 A 27 27 0 0 0 25 21 M 15 22 L 25 21 L 24 31'));
  } else if (c.type === 'solar-panel') {
    group.append(path('M -48 0 H -25 M 25 0 H 48 M -25 -22 H 25 V 22 H -25 Z M -8 -22 V 22 M 8 -22 V 22 M -25 0 H 25'));
  } else if (c.type === 'solar-charger') {
    group.append(path('M -65 0 H -47 M 47 0 H 65 M 0 31 V 60'));
    group.append(svg('rect', { x: -47, y: -31, width: 94, height: 62, rx: 5, class: 'symbol-path ic-shape' }));
    group.append(svg('text', { x: 0, y: 4, 'text-anchor': 'middle', class: 'ic-mark' }, 'CC/CV'));
  } else if (c.type === 'generator') {
    group.append(path('M -48 0 H -21 M 21 0 H 48 M -21 0 A 21 21 0 1 0 21 0 A 21 21 0 1 0 -21 0'));
    const icon = { sine: 'M -14 0 C -7 -19 7 19 14 0', square: 'M -14 8 H -7 V -8 H 7 V 8 H 14', triangle: 'M -14 7 L -7 -7 L 7 7 L 14 -7' };
    group.append(path(icon[c.signal.waveform], 'symbol-path generator-wave'));
  } else if (c.type === 'resistor') {
    group.append(path('M -48 0 H -30 L -24 -9 L -14 9 L -4 -9 L 6 9 L 16 -9 L 26 9 L 32 0 H 48'));
  } else if (c.type === 'capacitor') {
    group.append(path('M -48 0 H -6 M 6 0 H 48 M -6 -18 V 18 M 6 -18 V 18'));
  } else if (c.type === 'inductor') {
    group.append(path('M -48 0 H -28 a7 10 0 0 1 14 0 a7 10 0 0 1 14 0 a7 10 0 0 1 14 0 a7 10 0 0 1 14 0 H 48'));
  } else if (c.type === 'mosfet') {
    group.append(path('M -48 0 H -12 M -12 -22 V 22 M -3 -24 V -12 M -3 -6 V 6 M -3 12 V 24 M -3 -18 H 26 V -48 M -3 18 H 26 V 48 M -3 0 H 16 V 18 M 3 0 l7 -4 v8 Z'));
  } else if (c.type === 'relay') {
    group.append(path('M -50 -62 V -28 a10 7 0 0 1 0 14 a10 7 0 0 1 0 14 a10 7 0 0 1 0 14 a10 7 0 0 1 0 14 V 62 M 54 -62 V -30 M 28 62 V 30 M 80 62 V 30'));
    group.append(path('M -34 -1 H 51', 'symbol-path relay-link'));
    group.append(path('M 54 -30 L 80 30', 'symbol-path relay-arm'));
    group.append(...[[54, -30], [28, 30], [80, 30]].map(([cx, cy]) => svg('circle', { cx, cy, r: 3, class: 'contact' })));
  } else if (c.type === 'opamp') {
    group.append(path('M -62 -24 H -30 M -62 24 H -30 M -30 -44 L 46 0 L -30 44 Z M 46 0 H 68 M 0 -67 V -27 M 0 67 V 27', 'symbol-path ic-shape'));
    group.append(svg('text', { x: -20, y: -15, class: 'ic-mark' }, '+'), svg('text', { x: -20, y: 24, class: 'ic-mark' }, '−'));
  } else if (Object.hasOwn(boards, c.type)) {
    group.append(svg('rect', { x: -56, y: -82, width: 112, height: 164, rx: 9, class: 'symbol-path ic-shape' }));
    for (const [x, y] of Object.values(pinOffsets[c.type])) group.append(path(`M ${x} ${y} H ${Math.sign(x) * 56}`));
    group.append(svg('text', { x: 0, y: 4, 'text-anchor': 'middle', class: 'ic-mark' }, boards[c.type].mark));
  } else if (c.type === 'timer555' || c.type === 'regulator' || logicTypes.includes(c.type)) {
    const timer = c.type === 'timer555';
    const halfWidth = timer ? 52 : 34, halfHeight = timer ? 84 : 38;
    group.append(svg('rect', { x: -halfWidth, y: -halfHeight, width: halfWidth * 2, height: halfHeight * 2, rx: 7, class: 'symbol-path ic-shape' }));
    for (const [x, y] of Object.values(pinOffsets[c.type])) {
      group.append(path(x ? `M ${x} ${y} H ${Math.sign(x) * halfWidth}` : `M 0 ${y} V ${Math.sign(y) * halfHeight}`));
    }
    group.append(svg('text', { x: 0, y: 4, 'text-anchor': 'middle', class: 'ic-mark' }, timer ? '555' : c.type === 'regulator' ? '12 V' : c.type.toUpperCase()));
  } else if (c.type === 'changeover') {
    const y = c.position === 'charge' ? -28 : 28;
    group.append(path(`M -48 -28 H -20 M -48 28 H -20 M 48 0 H 18 L -20 ${y}`));
    group.append(...[-28, 28].map(cy => svg('circle', { cx: -20, cy, r: 3, class: 'contact' })), svg('circle', { cx: 18, r: 3, class: 'contact' }));
  } else if (c.type === 'switch') {
    group.append(path(`M -48 0 H -19 M 19 0 H 48 M -17 -1 L 17 ${c.closed ? '0' : '-16'}`));
    group.append(svg('circle', { cx: -19, r: 3, class: 'contact' }), svg('circle', { cx: 19, r: 3, class: 'contact' }));
  } else if (c.type === 'led' || c.type === 'diode' || c.type === 'zener') {
    group.append(path('M -48 0 H -13 M -13 -13 L 10 0 L -13 13 Z M 10 -13 V 13 M 10 0 H 48'));
    if (c.type === 'zener') group.append(path('M 10 -13 L 17 -18 M 10 13 L 3 18'));
    if (c.type === 'led') group.append(path('M 4 -17 L 15 -29 M 9 -28 L 15 -29 L 15 -23 M 16 -17 L 27 -29 M 21 -28 L 27 -29 L 27 -23', 'symbol-path led-rays'));
  } else if (c.type === 'npn' || c.type === 'pnp') {
    group.append(path('M -48 0 H -9 M -9 -20 V 20 M -9 -10 L 28 -36 V -55 M -9 10 L 28 36 V 55'));
    group.append(path(c.type === 'npn' ? 'M 8 29 L 21 31 L 13 20 Z' : 'M 4 -19 L 17 -21 L 12 -30 Z', 'contact'));
  } else group.append(path('M 0 -30 V -5 M -18 -5 H 18 M -12 1 H 12 M -6 7 H 6'));
  return group;
}

export function formatQuantity(value, unit, language) {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  const abs = Math.abs(value);
  const scales = unit === 'Ω' ? [[1e6, 'M'], [1e3, 'k'], [0, '']]
    : [[1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [0, 'p']];
  const [threshold, prefix] = value === 0 ? [1, ''] : scales.find(([minimum]) => abs >= minimum);
  const scale = threshold || (unit === 'Ω' ? 1 : 1e-12);
  if (!formats.has(language)) formats.set(language, new Intl.NumberFormat(language, { maximumSignificantDigits: 5 }));
  return `${formats.get(language).format(value / scale)} ${prefix}${unit}`;
}

export function formatMeterValue(value, mode, language) {
  if (mode !== 'diode' || !Number.isFinite(value)) return formatQuantity(value, meterUnit(mode), language);
  return `${new Intl.NumberFormat(language, { maximumFractionDigits: 3 }).format(value)} V`;
}

export function updateLed(group, measurement) {
  const lit = measurement?.region === 'forward';
  group.setAttribute('data-led-state', lit ? 'lit' : 'dark');
  if (lit) group.style.setProperty('--led-brightness', Math.min(1, 0.2 + measurement.current * 55));
  else group.style.removeProperty('--led-brightness');
}

export function updateRelay(group, measurement) {
  const position = measurement?.position ?? 'nc';
  if (group.dataset.relayState === position) return;
  group.dataset.relayState = position;
  group.querySelector('.relay-arm').setAttribute('d', `M 54 -30 L ${position === 'no' ? 28 : 80} 30`);
}

export function updateIC(group, measurement) {
  group.dataset.icState = measurement?.region ?? 'unpowered';
}

export function setCameraView(svgBoard, camera) {
  svgBoard.setAttribute('viewBox', [camera.x, camera.y, camera.width, camera.height].join(' '));
}

export function viewOf(svgBoard, circuit, state, result, t, lang) {
  setCameraView(svgBoard, state.camera);
  const points = layout(circuit);
  const wires = svg('g', { class: 'wires' });
  const parts = svg('g', { class: 'parts' });
  const pins = svg('g', { class: 'pins' });
  const plan = wirePaths(circuit, points);
  const selectedWire = state.selection?.kind === 'wire' && circuit.wires.find(w => w.id === state.selection.id);
  const selectedNet = selectedWire ? plan.byPin.get(selectedWire.a) : null;
  const degrees = new Map();
  for (const w of circuit.wires) {
    degrees.set(w.a, (degrees.get(w.a) ?? 0) + 1);
    degrees.set(w.b, (degrees.get(w.b) ?? 0) + 1);
    const line = plan.paths.get(w.id);
    const d = dPath(line);
    const selected = state.selection?.kind === 'wire' && state.selection.id === w.id;
    const title = `${t.wire}: ${w.a} ↔ ${w.b}`;
    const group = button('g', { 'data-wire': w.id, class: `wire${selected ? ' selected' : ''}` }, title);
    const net = plan.byPin.get(w.a);
    if (net === selectedNet) group.classList.add('net-highlight');
    if (plan.conflicts.includes(w.id)) group.classList.add('route-conflict');
    group.append(path(d, 'wire-gap'), path(d, 'wire-line'), path(d, 'wire-target'));
    const current = result?.wireCurrents.get(w.id);
    if (state.showCurrent && typeof current === 'number' && Math.abs(current) > 1e-14) {
      const arrow = currentArrow(line, current);
      if (arrow) group.append(arrow);
    }
    wires.append(group);
  }
  for (const c of circuit.components) {
    const selected = state.selection?.kind === 'component' && state.selection.id === c.id;
    const group = button('g', { transform: `translate(${c.x} ${c.y})`, 'data-component': c.id, class: `part${selected ? ' selected' : ''}` }, `${c.id} · ${t[c.type]}`);
    const measurement = result?.parts.get(c.id);
    if (c.type === 'led') updateLed(group, measurement);
    const micro = Object.hasOwn(boards, c.type);
    const bounds = micro ? { x: -56, y: -82, width: 112, height: 164 } : c.type === 'relay' ? { x: -70, y: -46, width: 164, height: 92 }
      : c.type === 'timer555' ? { x: -56, y: -86, width: 112, height: 172 } : { x: -43, y: -28, width: 86, height: 56 };
    group.append(svg('rect', { ...bounds, rx: 10, class: 'part-target', transform: `rotate(${c.rotation})` }), drawSymbol(c));
    if (c.type === 'relay') updateRelay(group, measurement);
    if (integratedTypes.includes(c.type)) updateIC(group, measurement);
    const polarityShift = c.type === 'battery' ? 26 : 31;
    if (['battery', 'rechargeable', 'solar-panel'].includes(c.type)) for (const [position, sign] of [[-polarityShift, '+'], [polarityShift, '−']]) {
      const [x, y] = offsets(position, c.rotation === 180 ? 16 : -16, c.rotation);
      group.append(svg('text', { x, y, class: 'polarity-label', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, sign));
    }
    const side = c.rotation % 180 !== 0;
    const transistor = ['npn', 'pnp', 'mosfet'].includes(c.type);
    const source = ['battery', 'generator', 'rechargeable', 'solar-panel'].includes(c.type);
    const label = micro ? { x: 0, y: side ? -69 : -92, 'text-anchor': 'middle' }
      : side ? { x: source ? -28 : 22, y: -5, 'text-anchor': source ? 'end' : 'start' }
      : { x: transistor ? 43 : 0, y: c.type === 'ground' || c.type === 'led' ? 28 : transistor ? 2
        : c.type === 'timer555' ? -91 : integratedTypes.includes(c.type) ? -46
          : c.type === 'solar-charger' ? -40 : ['changeover', 'generator'].includes(c.type) ? -32 : -22,
        'text-anchor': transistor ? 'start' : 'middle' };
    group.append(svg('text', { ...label, class: 'part-label' }, c.id));
    const value = c.type === 'resistor' ? formatQuantity(c.ohms, 'Ω', lang) : c.type === 'battery' ? formatQuantity(c.volts ?? 12, 'V', lang)
      : c.type === 'zener' ? formatQuantity(c.zenerVolts, 'V', lang) : c.type === 'ground' ? '0 V'
      : c.type === 'capacitor' ? (c.microfarads<1?formatQuantity(c.microfarads*1e-6,'F',lang):`${new Intl.NumberFormat(lang).format(c.microfarads)} µF`) : c.type === 'generator' ? formatQuantity(c.signal.frequency, 'Hz', lang)
        : c.type === 'inductor' ? formatQuantity(c.henries, 'H', lang) : '';
    if (value) group.append(svg('text', { ...label, y: label.y + (side || c.type === 'ground' ? 16 : 43), class: 'part-value' }, value));
    const current = measurement?.current;
    if (state.showCurrent && current !== undefined && current !== null) {
      group.append(svg('text', { ...label, y: label.y + (side ? 32 : 60), class: 'part-current' }, formatQuantity(Math.abs(current), 'A', lang)));
    }
    parts.append(group);
  }
  for (const [key, position] of points) {
    const { x, y, junction, owner, pin } = position;
    const active = state.pending === key;
    const selected = junction && state.selection?.kind === 'junction' && state.selection.id === junction.id;
    const positive = circuit.probe.p === key;
    const negative = circuit.probe.n === key;
    const red = circuit.meter?.red === key;
    const black = circuit.meter?.black === key;
    const polarized = ['diode', 'led', 'zener'].includes(owner?.type);
    const transistor = owner?.type === 'npn' || owner?.type === 'pnp';
    const changeover = owner?.type === 'changeover';
    const magneticPins = magneticStrings[lang].pins[owner?.type];
    const integratedPins = icPinNames[owner?.type] ?? (logicTypes.includes(owner?.type) ? icPinNames.logic
      : owner?.type === 'solar-charger' ? { in: 'IN+', out: 'BAT+', low: 'GND' } : null);
    const boardPin = owner && Object.hasOwn(boards, owner.type) ? boardPinLabel(owner.type, pin) : null;
    const pinNames = polarized ? { a: t.anode, k: t.cathode } : transistor ? { b: t.base, c: t.collector, e: t.emitter }
      : changeover ? { a: t.chargeTerminal, b: t.dischargeTerminal, c: t.commonTerminal } : magneticPins ?? integratedPins;
    const label = `${junction ? t.junction : `${owner.id} · ${t.pin}`} ${junction ? junction.id : boardPin ?? pinNames?.[pin] ?? t[`pin${pin}`]}`;
    const group = button('g', { transform: `translate(${x} ${y})`, 'data-pin': key, class: `pin${active || selected ? ' selected' : ''}${positive ? ' positive-probe' : ''}${negative ? ' negative-probe' : ''}` }, label);
    group.append(svg('circle', { r: 5, class: 'pin-target' }));
    if (plan.byPin.get(key) === selectedNet) group.append(svg('circle', { r: 8, class: 'net-ring' }));
    if (active) group.append(svg('circle', { class: 'pin-pending', r: 13 }));
    const degree = degrees.get(key) ?? 0;
    const marking = circuit.testPoints?.[key] || circuit.netLabels?.[key];
    if (marking) {
      group.append(svg('circle', { r: 8, class: 'net-ring' }),
        svg('text', { x: 10, y: 33, class: 'probe-mark' }, marking));
    }
    if (!junction || degree !== 2 || active || selected) group.append(svg('circle', { r: junction ? (degree > 2 ? 5 : 3) : 4.5, class: junction ? 'junction-dot' : 'terminal', 'data-degree': degree }));
    if (polarized || transistor || changeover || magneticPins || owner?.type === 'capacitor') group.append(svg('text', { x: -11, y: -8, class: 'pin-letter', 'aria-hidden': 'true' }, pin.toUpperCase()));
    if (integratedPins) {
      const right = pinOffsets[owner.type][pin][0] > 0;
      group.append(svg('text', { x: right ? 1 : -2, y: -10, 'text-anchor': right ? 'start' : 'end',
        class: 'pin-letter ic-pin', 'aria-hidden': 'true' }, integratedPins[pin]));
    }
    if (boardPin) {
      const side = position.direction.x;
      group.append(svg('text', { x: side > 0 ? 2 : -2, y: position.direction.y > 0 ? 19 : -10,
        'text-anchor': side > 0 ? 'start' : side < 0 ? 'end' : 'middle', class: 'pin-letter ic-pin' }, boardPin));
    }
    if (positive || negative) {
      group.append(svg('circle', { r: 10, class: 'probe-ring' }));
      group.append(svg('text', { x: 9, y: -9, class: 'probe-mark' }, positive && negative ? '+/−' : positive ? '+' : '−'));
    }
    if (red || black) {
      const color = red ? 'meter-red-mark' : 'meter-com-mark';
      const redLabel = meterStrings[lang].redMark;
      const text = black ? red ? `${redLabel}/COM` : 'COM' : redLabel;
      group.append(svg('circle', { r: 13, class: `meter-pin-ring ${color}` }));
      group.append(svg('text', { x: 10, y: 20, class: `meter-pin-label ${color}`, 'aria-hidden': 'true' }, text));
    }
    const scope = state.scopeOpen && circuit.scope;
    const leads = scope ? scopeLeads.filter(lead => scope[lead] === key) : [];
    if (leads.length) {
      const color = `scope-probe-${leads[0]}`;
      const tag = leads.map(lead => lead === 'reference' ? 'REF' : lead.toUpperCase()).join('/');
      group.append(svg('circle', { r: 10, class: `scope-pin-ring ${color}` }),
        svg('text', { x: 8, y: -11, class: `scope-pin-label ${color}`, 'aria-hidden': 'true' }, tag));
    }
    pins.append(group);
  }
  svgBoard.replaceChildren(wires, parts, pins);
}
