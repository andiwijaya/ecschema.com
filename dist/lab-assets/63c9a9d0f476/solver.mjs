import { endpoint, endpoints, validateCircuit } from './model.mjs';

class NodeSets {
  constructor(keys) { this.parents = new Map(keys.map(key => [key, key])); }
  find(key) {
    const parent = this.parents.get(key);
    if (parent === key) return key;
    const root = this.find(parent);
    this.parents.set(key, root);
    return root;
  }
  join(a, b) { this.parents.set(this.find(a), this.find(b)); }
}

const sourceVoltage = 12;
const groundKey = '#0';

export function solveLinearSystem(matrix) {
  const size = matrix.length;
  const scale = matrix.map(row => Math.max(...row.subarray(0, size).map(Math.abs)));
  for (let column = 0; column < size; column++) {
    let pivot = column;
    for (let row = column + 1; row < size; row++) {
      if (Math.abs(matrix[row][column]) / (scale[row] || 1) > Math.abs(matrix[pivot][column]) / (scale[pivot] || 1)) pivot = row;
    }
    if (Math.abs(matrix[pivot][column]) <= 1e-13 * scale[pivot]) return null;
    [matrix[column], matrix[pivot]] = [matrix[pivot], matrix[column]];
    [scale[column], scale[pivot]] = [scale[pivot], scale[column]];
    for (let row = column + 1; row < size; row++) {
      const multiplier = matrix[row][column] / matrix[column][column];
      if (!multiplier) continue;
      matrix[row][column] = 0;
      for (let i = column + 1; i <= size; i++) matrix[row][i] -= multiplier * matrix[column][i];
    }
  }
  const solution = new Float64Array(size);
  for (let row = size - 1; row >= 0; row--) {
    let value = matrix[row][size];
    for (let column = row + 1; column < size; column++) value -= matrix[row][column] * solution[column];
    solution[row] = value / matrix[row][row];
  }
  return solution.every(Number.isFinite) ? solution : null;
}

function sourceConstraints(sources, nodes) {
  const sets = new NodeSets(nodes);
  const tree = new Map(nodes.map(key => [key, []]));
  const independent = [];
  const ambiguous = new Set();
  const warnings = [];
  for (const source of sources) {
    const { a, b, id } = source;
    if (a === b) { warnings.push({ code: 'short', id }); continue; }
    if (sets.find(a) !== sets.find(b)) {
      sets.join(a, b);
      independent.push(source);
      tree.get(a).push({ next: b, drop: sourceVoltage, id });
      tree.get(b).push({ next: a, drop: -sourceVoltage, id });
      continue;
    }
    const frontier = [{ key: a, drop: 0, path: [] }];
    const visited = new Set([a]);
    for (const step of frontier) {
      if (step.key === b) {
        if (step.drop !== sourceVoltage) warnings.push({ code: 'conflict', id });
        else {
          warnings.push({ code: 'redundant', id });
          [id, ...step.path].forEach(item => ambiguous.add(item));
        }
        break;
      }
      for (const edge of tree.get(step.key)) {
        if (visited.has(edge.next)) continue;
        visited.add(edge.next);
        frontier.push({ key: edge.next, drop: step.drop + edge.drop, path: [...step.path, edge.id] });
      }
    }
  }
  return { independent, ambiguous, warnings };
}

function solveIsland(nodes, resistors, sources, reference) {
  const index = new Map(nodes.filter(node => node !== reference).map((node, i) => [node, i]));
  const size = index.size + sources.length;
  const matrix = Array.from({ length: size }, () => new Float64Array(size + 1));
  const add = (row, col, value) => { if (row !== undefined && col !== undefined) matrix[row][col] += value; };
  for (const r of resistors) {
    const a = index.get(r.a), b = index.get(r.b), g = 1 / r.ohms;
    add(a, a, g); add(b, b, g); add(a, b, -g); add(b, a, -g);
  }
  for (const [i, source] of sources.entries()) {
    const a = index.get(source.a), b = index.get(source.b), s = index.size + i;
    add(a, s, 1); add(b, s, -1); add(s, a, 1); add(s, b, -1);
    matrix[s][size] = sourceVoltage;
  }
  const solution = solveLinearSystem(matrix);
  if (!solution) return null;
  return {
    volts: new Map(nodes.map(node => [node, node === reference ? 0 : solution[index.get(node)]])),
    amps: new Map(sources.map((source, i) => [source.id, solution[index.size + i]]))
  };
}

// An ideal connection carries uniquely determined current only when it is a bridge.
function bridgeCurrents(graph, injection, allowed) {
  const times = new Map();
  const currents = new Map();
  let time = 0;
  function visit(key, incoming) {
    const order = ++time;
    times.set(key, order);
    let low = order;
    let sum = injection.get(key) || 0;
    for (const edge of graph.get(key)) {
      if (edge === incoming) continue;
      const next = edge.a === key ? edge.b : edge.a;
      if (times.has(next)) { low = Math.min(low, times.get(next)); continue; }
      const child = visit(next, edge);
      low = Math.min(low, child.low);
      sum += child.sum;
      if (child.low > order && allowed(key)) currents.set(edge.id, key === edge.a ? -child.sum : child.sum);
    }
    return { low, sum };
  }
  for (const key of graph.keys()) if (!times.has(key)) visit(key, null);
  return currents;
}

export function solve(input) {
  const circuit = validateCircuit(input);
  const keys = endpoints(circuit);
  const net = new NodeSets([...keys, groundKey]);
  const ideal = new Map([...keys, groundKey].map(key => [key, []]));
  const grounds = circuit.components.filter(c => c.type === 'ground');
  const joins = [
    ...circuit.wires.map(w => ({ ...w, id: `w:${w.id}` })),
    ...grounds.map(c => ({ id: `g:${c.id}`, a: endpoint(c.id, 'g'), b: groundKey })),
    ...circuit.components.filter(c => c.type === 'switch' && c.closed).map(c => ({ id: `s:${c.id}`, a: endpoint(c.id, 'a'), b: endpoint(c.id, 'b') }))
  ];
  for (const edge of joins) {
    net.join(edge.a, edge.b);
    ideal.get(edge.a).push(edge);
    ideal.get(edge.b).push(edge);
  }
  const ref = net.find(groundKey);
  const pinNodes = new Map(keys.map(key => [key, net.find(key)]));
  const islands = new NodeSets([...new Set(pinNodes.values())]);
  const groups = new Map();
  const electrical = circuit.components.filter(c => c.type === 'battery' || c.type === 'resistor').map(c => {
    const pa = endpoint(c.id, c.type === 'battery' ? 'p' : 'a');
    const pb = endpoint(c.id, c.type === 'battery' ? 'n' : 'b');
    const a = pinNodes.get(pa), b = pinNodes.get(pb);
    islands.join(a, b);
    return { ...c, a, b, pa, pb };
  });
  for (const node of pinNodes.values()) {
    const group = islands.find(node);
    if (!groups.has(group)) groups.set(group, { nodes: new Set(), resistors: [], sources: [] });
    groups.get(group).nodes.add(node);
  }
  for (const item of electrical) groups.get(islands.find(item.a))[item.type === 'battery' ? 'sources' : 'resistors'].push(item);
  const warnings = [];
  if (!grounds.length) warnings.push({ code: 'ground' });
  const absolute = new Map();
  const relative = new Map();
  const amps = new Map();
  const badNets = new Set();
  let floating = 0;
  for (const { nodes: entries, resistors, sources } of groups.values()) {
    const nodes = [...entries];
    if (!entries.has(ref)) floating += nodes.length;
    const constraints = sourceConstraints(sources, nodes);
    warnings.push(...constraints.warnings);
    if (constraints.warnings.some(w => w.code === 'short' || w.code === 'conflict')) continue;
    const computed = solveIsland(nodes, resistors, constraints.independent, entries.has(ref) ? ref : nodes[0]);
    if (!computed) { warnings.push({ code: 'singular' }); continue; }
    for (const [node, volts] of computed.volts) {
      relative.set(node, volts);
      if (entries.has(ref)) absolute.set(node, volts);
    }
    for (const [id, current] of computed.amps) if (!constraints.ambiguous.has(id)) amps.set(id, current);
    for (const source of sources.filter(s => constraints.ambiguous.has(s.id))) {
      badNets.add(source.a); badNets.add(source.b);
    }
  }
  if (floating && grounds.length) warnings.push({ code: 'floating', count: floating });
  const difference = (pa, pb) => {
    if (!pinNodes.has(pa)) return null;
    const a = pinNodes.get(pa);
    const b = pb === groundKey ? ref : pinNodes.get(pb);
    if (!relative.has(a) || !relative.has(b) || islands.find(a) !== islands.find(b)) return null;
    return relative.get(a) - relative.get(b);
  };
  const parts = new Map();
  const injection = new Map();
  for (const { id, type, pa, pb, ohms } of electrical) {
    const voltage = difference(pa, pb);
    const current = type === 'battery' ? amps.get(id) ?? null : voltage === null ? null : voltage / ohms;
    parts.set(id, { voltage, current, power: voltage === null || current === null ? null : voltage * current });
    if (current === null) continue;
    injection.set(pa, (injection.get(pa) ?? 0) - current);
    injection.set(pb, (injection.get(pb) ?? 0) + current);
  }
  const calculated = bridgeCurrents(ideal, injection, key => relative.has(net.find(key)) && !badNets.has(net.find(key)));
  for (const c of circuit.components.filter(item => item.type === 'switch')) {
    parts.set(c.id, {
      voltage: difference(endpoint(c.id, 'a'), endpoint(c.id, 'b')),
      current: c.closed ? calculated.get(`s:${c.id}`) ?? null : 0,
      power: 0
    });
  }
  const nodeVolts = new Map(keys.map(key => [key, absolute.get(pinNodes.get(key)) ?? null]));
  const wireCurrents = new Map(circuit.wires.map(w => [w.id, calculated.get(`w:${w.id}`) ?? null]));
  const probe = circuit.probe.p === null ? null : difference(circuit.probe.p, circuit.probe.n ?? groundKey);
  return { parts, nodeVolts, wireCurrents, probe, warnings };
}
