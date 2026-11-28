import { endpoint, junctionKey } from './model.mjs';

const svgNS = 'http://www.w3.org/2000/svg';
export const svg = (tag, attributes = {}, content) => {
  const element = document.createElementNS(svgNS, tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  if (content !== undefined) element.textContent = content;
  return element;
};

const pinOffsets = {
  battery: { p: [-48, 0], n: [48, 0] },
  resistor: { a: [-48, 0], b: [48, 0] },
  switch: { a: [-48, 0], b: [48, 0] },
  ground: { g: [0, -30] }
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
    for (const [pin, [x, y]] of Object.entries(pinOffsets[c.type])) {
      const [dx, dy] = offsets(x, y, c.rotation);
      points.set(endpoint(c.id, pin), { x: c.x + dx, y: c.y + dy, owner: c, pin });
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
export function route(a, b) {
  if (a.x === b.x || a.y === b.y) return [a, b];
  const middle = perpendicular(a, b) ? (a.x + b.x) / 2 : (a.y + b.y) / 2;
  return perpendicular(a, b)
    ? [a, { x: middle, y: a.y }, { x: middle, y: b.y }, b]
    : [a, { x: a.x, y: middle }, { x: b.x, y: middle }, b];
}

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
  if (c.type === 'battery') {
    group.append(path('M -48 0 H -8 M 8 0 H 48 M -8 -18 V 18 M 8 -11 V 11'), path('M -32 -15 H -22 M -27 -20 V -10 M 22 -15 H 32', 'polarity-marks'));
  } else if (c.type === 'resistor') {
    group.append(path('M -48 0 H -30 L -24 -9 L -14 9 L -4 -9 L 6 9 L 16 -9 L 26 9 L 32 0 H 48'));
  } else if (c.type === 'switch') {
    group.append(path(`M -48 0 H -19 M 19 0 H 48 M -17 -1 L 17 ${c.closed ? '0' : '-16'}`));
    group.append(svg('circle', { cx: -19, r: 3, class: 'contact' }), svg('circle', { cx: 19, r: 3, class: 'contact' }));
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

export function viewOf(svgBoard, circuit, state, result, t, lang) {
  const camera = state.camera;
  svgBoard.setAttribute('viewBox', [camera.x, camera.y, camera.width, camera.height].join(' '));
  const points = layout(circuit);
  const wires = svg('g', { class: 'wires' });
  const parts = svg('g', { class: 'parts' });
  const pins = svg('g', { class: 'pins' });
  const degrees = new Map();
  for (const w of circuit.wires) {
    degrees.set(w.a, (degrees.get(w.a) ?? 0) + 1);
    degrees.set(w.b, (degrees.get(w.b) ?? 0) + 1);
    const line = route(points.get(w.a), points.get(w.b));
    const d = dPath(line);
    const selected = state.selection?.kind === 'wire' && state.selection.id === w.id;
    const title = `${t.wire}: ${w.a} ↔ ${w.b}`;
    const group = button('g', { 'data-wire': w.id, class: `wire${selected ? ' selected' : ''}` }, title);
    group.append(path(d, 'wire-line'), path(d, 'wire-target'));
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
    group.append(svg('rect', { x: -43, y: -28, width: 86, height: 56, rx: 10, class: 'part-target', transform: `rotate(${c.rotation})` }), drawSymbol(c));
    const side = c.rotation % 180 !== 0;
    const label = side ? { x: c.type === 'battery' ? -28 : 22, y: -5, 'text-anchor': c.type === 'battery' ? 'end' : 'start' } : { x: 0, y: c.type === 'ground' ? 27 : -19, 'text-anchor': 'middle' };
    group.append(svg('text', { ...label, class: 'part-label' }, c.id));
    const value = c.type === 'resistor' ? formatQuantity(c.ohms, 'Ω', lang) : c.type === 'battery' ? '12 V' : c.type === 'ground' ? '0 V' : '';
    if (value) group.append(svg('text', { ...label, y: label.y + (side || c.type === 'ground' ? 16 : 43), class: 'part-value' }, value));
    const current = result?.parts.get(c.id)?.current;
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
    const label = `${junction ? t.junction : `${owner.id} · ${t.pin}`} ${junction ? junction.id : t[`pin${pin}`]}`;
    const group = button('g', { transform: `translate(${x} ${y})`, 'data-pin': key, class: `pin${active || selected ? ' selected' : ''}${positive ? ' positive-probe' : ''}${negative ? ' negative-probe' : ''}` }, label);
    group.append(svg('circle', { r: 5, class: 'pin-target' }));
    if (active) group.append(svg('circle', { class: 'pin-pending', r: 13 }));
    const degree = degrees.get(key) ?? 0;
    if (!junction || degree !== 2 || active || selected) group.append(svg('circle', { r: junction ? (degree > 2 ? 5 : 3) : 4.5, class: junction ? 'junction-dot' : 'terminal', 'data-degree': degree }));
    if (positive || negative) {
      group.append(svg('circle', { r: 10, class: 'probe-ring' }));
      group.append(svg('text', { x: 9, y: -9, class: 'probe-mark' }, positive && negative ? '+/−' : positive ? '+' : '−'));
    }
    pins.append(group);
  }
  svgBoard.replaceChildren(wires, parts, pins);
}
