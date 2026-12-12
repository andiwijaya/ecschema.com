import { endpoint, endpoints, meterPort, resistanceValid, types, validateCircuit } from './model.mjs';
import { diodeTest, junctionCurrent, junctionLine, junctionModel, limits, semiconductorTypes, zenerPowerLimit } from './semiconductors.mjs';
import { signalVoltage } from './signals.mjs';
import { channelOn, magneticTypes, mosfet } from './magnetic.mjs';
import { icBranches, initialTimer, integratedReading, integratedTypes, opampGain, outputCurrentLimit, railDriver, railSpec } from './integrated.mjs';
import { boardBiases, boardPinLabel, boards } from './boards.mjs';
import { hasSolarCharge, initialSolarCharge, solveSolarOperatingPoint } from './solar-charge.mjs';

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

const groundKey = '#0';
const meterEdge = '#meter';
const currentTolerance = 1e-8;
export const continuityLimit = 50;
const meterReading = (status, value = null) => ({ status, value: Object.is(value, -0) ? 0 : value });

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
    const { a, b, id, voltage, type } = source;
    const capacitor = type === 'capacitor';
    if (a === b) {
      if (!capacitor || Math.abs(voltage) > 1e-8) warnings.push({ code: capacitor ? 'capacitor-conflict' : 'short', id });
      continue;
    }
    if (sets.find(a) !== sets.find(b)) {
      sets.join(a, b);
      independent.push(source);
      tree.get(a).push({ next: b, drop: voltage, id });
      tree.get(b).push({ next: a, drop: -voltage, id });
      continue;
    }
    const frontier = [{ key: a, drop: 0, path: [] }];
    const visited = new Set([a]);
    for (const step of frontier) {
      if (step.key === b) {
        if (Math.abs(step.drop - voltage) > 1e-8) warnings.push({ code: capacitor ? 'capacitor-conflict' : 'conflict', id });
        else {
          if (!capacitor) warnings.push({ code: 'redundant', id });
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

function solveIsland(nodes, resistors, sources, reference, junctions = [], injection = null, capacitors = [], dt = 0,
  { inductors = [], fixed = null, channels = [], controllers = [], junctionSeed } = {}) {
  const index = new Map(nodes.filter(node => node !== reference).map((node, i) => [node, i]));
  const size = index.size + sources.length;
  const matrix = Array.from({ length: size }, () => new Float64Array(size + 1));
  const add = (row, col, value) => { if (row !== undefined && col !== undefined) matrix[row][col] += value; };
  const stampConductance = (a, b, g) => {
    add(a, a, g); add(b, b, g); add(a, b, -g); add(b, a, -g);
  };
  for (const r of resistors) {
    const a = index.get(r.a), b = index.get(r.b);
    stampConductance(a, b, 1 / r.ohms);
    if (r.bias) { add(a, size, r.bias / r.ohms); add(b, size, -r.bias / r.ohms); }
  }
  if (dt > 0) for (const capacitor of capacitors) {
    const a = index.get(capacitor.a), b = index.get(capacitor.b);
    if (a === b) continue;
    const g = capacitor.farads / dt;
    stampConductance(a, b, g);
    add(a, size, g * capacitor.voltage); add(b, size, -g * capacitor.voltage);
  }
  for (const item of inductors) {
    const a = index.get(item.a), b = index.get(item.b);
    if (a === b) continue;
    const { conductance, history } = inductorCompanion(item, dt);
    stampConductance(a, b, conductance);
    add(a, size, -history); add(b, size, history);
  }
  if (fixed) for (const [key, row] of index) matrix[row][size] += fixed.get(key) ?? 0;
  for (const [i, source] of sources.entries()) {
    const a = index.get(source.a), b = index.get(source.b), s = index.size + i;
    add(a, s, 1); add(b, s, -1); add(s, a, 1); add(s, b, -1);
    matrix[s][size] = source.voltage;
  }
  if (injection !== null) matrix[index.get(injection.node)][size] += injection.amps;
  const links = controllers.length ? [...resistors, ...sources, ...capacitors, ...inductors, ...junctions] : [];
  const nonlinear = junctions.length || channels.length || controllers.length
    ? solveJunctions(matrix, index, nodes, junctions, channels, controllers, links, junctionSeed) : { solution: solveLinearSystem(matrix) };
  const solution = nonlinear?.solution;
  if (!solution) return null;
  return {
    volts: new Map(nodes.map(node => [node, node === reference ? 0 : solution[index.get(node)]])),
    amps: new Map(sources.map((source, i) => [source.id, solution[index.size + i]])),
    roots: nonlinear.roots, ic: nonlinear.ic ?? [], active: nonlinear.active
  };
}

function inductorCompanion({ henries, ohms, current }, dt) {
  const denominator = henries + ohms * dt;
  return { conductance: dt / denominator, history: henries * current / denominator };
}

function solveJunctions(matrix, index, nodes, junctions, channels, controllers, links, junctionSeed) {
  const rhs = matrix.length;
  const seen = new Set();
  let active = [...junctions, ...channels].map(j => junctionSeed?.get(j.key) ?? false);
  const search = !controllers.length && !channels.length && junctions.some(j => j.branches.length > 1);
  const candidates = [];
  const pattern = state => state.map(Number).join('');
  const local = new Set(nodes);
  let modes = controllers.map(({ type, pins }) => type === 'regulator' ? 'low-input'
    : type === 'opamp' && local.has(pins.plus) && local.has(pins.minus) ? 'linear' : 'output-low');
  let dischargeLimits = controllers.map(() => false);
  const signatureFor = state => pattern(state) + '|' + modes.join(',') + '|' + pattern(dischargeLimits);
  for (let step = 0; step < (search ? 96 : 40 + controllers.length); step++) {
    if (seen.has(signatureFor(active))) {
      do { active = candidates.pop(); } while (active && seen.has(signatureFor(active)));
      if (!active) return null;
    }
    const signature = signatureFor(active);
    seen.add(signature);
    const system = matrix.map(row => row.slice());
    const add = (row, col, value) => { if (row !== undefined && col !== undefined) system[row][col] += value; };
    for (const [i, junction] of junctions.entries()) {
      const { slope, offset } = junctionLine(junction, active[i]);
      const a = index.get(junction.a), b = index.get(junction.b);
      for (const path of junction.branches) {
        const from = index.get(path.a), to = index.get(path.b);
        const gain = slope * path.fraction;
        add(from, a, gain); add(from, b, -gain);
        add(to, a, -gain); add(to, b, gain);
        add(from, rhs, -offset * path.fraction); add(to, rhs, offset * path.fraction);
      }
    }
    for (const [i, channel] of channels.entries()) {
      if (!active[junctions.length + i]) continue;
      const d = index.get(channel.d), s = index.get(channel.s), gain = 1 / mosfet.onResistance;
      add(d, d, gain); add(s, s, gain); add(d, s, -gain); add(s, d, -gain);
    }
    const linked = controllers.length ? new NodeSets(nodes) : null;
    if (linked) for (const { a, b } of links) linked.join(a, b);
    for (const [i, { type, pins, driver }] of controllers.entries()) {
      for (const { from, to, reference = to, gain, dependent, connected, bias, controlGain = opampGain } of icBranches(type, modes[i], dischargeLimits[i], driver)) {
        const a = index.get(pins[from]), b = index.get(pins[to]), r = index.get(pins[reference]);
        add(a, a, gain); add(a, r, -gain); add(b, a, -gain); add(b, r, gain);
        if (connected) linked.join(pins[from], pins[to]);
        if (bias) { add(a, rhs, -bias); add(b, rhs, bias); }
        if (dependent) {
          const p = index.get(pins.plus), n = index.get(pins.minus), g = gain * controlGain;
          add(a, p, -g); add(a, n, g); add(b, p, g); add(b, n, -g);
        }
      }
    }
    const solution = solveLinearSystem(system);
    if (!solution) return null;
    const volts = node => solution[index.get(node)] ?? 0;
    const next = junctions.map((j, i) => {
      const overKnee = volts(j.a) - volts(j.b) - j.knee;
      return Math.abs(overKnee) <= 1e-12 ? active[i] : overKnee > 0;
    });
    for (const channel of channels) next.push((!linked || linked.find(channel.g) === linked.find(channel.s))
      && channelOn(volts(channel.g) - volts(channel.s)));
    const difference = (a, b) => local.has(a) && local.has(b) && linked.find(a) === linked.find(b) ? volts(a) - volts(b) : null;
    const ic = controllers.map((device, i) => integratedReading(device, difference, modes[i]));
    const states = ic.map(reading => reading.driverMode ?? reading.region);
    const nextLimits = ic.map(reading => Boolean(reading.dischargeLimited));
    if (next.every((on, i) => on === active[i]) && states.every((mode, i) => mode === modes[i])
      && nextLimits.every((limited, i) => limited === dischargeLimits[i])) {
      return { solution, ic, roots: linked, active };
    }
    // Coupled junctions can oscillate between active sets when every invalid
    // branch is flipped at once. Save individual pivots as bounded fallbacks.
    if (search) {
      const changed = next.flatMap((on, i) => on === active[i] ? [] : [i]);
      if (changed.length > 1) for (const i of changed) {
        const pivot = active.slice();
        pivot[i] = next[i];
        if (!seen.has(signatureFor(pivot))) candidates.push(pivot);
      }
    }
    active = next;
    modes = states;
    dischargeLimits = nextLimits;
  }
  return null;
}

function passiveReading(mode, a, b, first, second, parts) {
  const capacitors = first === second ? first.capacitors : [...first.capacitors, ...second.capacitors];
  const inductors = first === second ? first.inductors : [...first.inductors, ...second.inductors];
  if (capacitors.some(item => Math.abs(parts.get(item.id)?.voltage ?? item.voltage) > 1e-6)) return meterReading('charged');
  if (inductors.some(item => Math.abs(parts.get(item.id)?.current ?? item.current) > currentTolerance)) return meterReading('energized-inductor');
  // Sources in either island have a terminal reachable along a passive path.
  if ([first, second].some(group => group.sources.length || group.resistors.some(r => r.bias !== undefined))) return meterReading('powered');
  if (capacitors.length || inductors.length) return meterReading('reactive');
  if (first !== second) return meterReading('open');
  if (mode === 'diode') {
    if (a === b) return meterReading('ok', 0);
    const volts = solveIsland([...first.nodes], first.resistors, [], b, first.junctions, { node: a, amps: diodeTest.amps })?.volts.get(a);
    if (!Number.isFinite(volts) || volts < -1e-9) return meterReading('indeterminate');
    return volts > diodeTest.maxVolts ? meterReading('open') : meterReading('ok', Math.max(0, volts));
  }
  if (a !== b && first.junctions.length) return meterReading('nonlinear');
  const ohms = a === b ? 0 : solveIsland([...first.nodes], first.resistors, [], b, [], { node: a, amps: 1 })?.volts.get(a);
  if (!Number.isFinite(ohms) || ohms < 0) return meterReading('indeterminate');
  if (mode === 'resistance') return meterReading('ok', ohms);
  return meterReading(ohms <= continuityLimit + 1e-9 ? 'connected' : 'disconnected', ohms);
}

function addEdge(graph, edge) {
  graph.get(edge.a).push(edge);
  graph.get(edge.b).push(edge);
}

function injectBranch(injection, a, b, current) {
  injection.set(a, (injection.get(a) ?? 0) - current);
  injection.set(b, (injection.get(b) ?? 0) + current);
}

function deviceReadings(junctions, volts) {
  const injections = new Map();
  const junctionAmps = junctions.map(j => {
    const current = junctionCurrent(j, volts.get(j.a) - volts.get(j.b));
    for (const path of j.branches) injectBranch(injections, path.pa, path.pb, path.fraction * current);
    return current;
  });
  const incoming = [...injections].map(([key, amps]) => [key, Math.abs(amps) < 1e-10 ? 0 : -amps]);
  return { incoming, junctionAmps };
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

export function solve(input, defect = null, timing) {
  return solveCircuit(validateCircuit(input), defect, timing);
}

export function createCircuitSolver(input, stimulus=null) {
  const circuit = validateCircuit(input);
  if(stimulus){
    const item=circuit.components.find(p=>p.type==='generator'&&p.id===stimulus.target);
    if(!item)throw Error('source');
    item.signal={frequency:stimulus.bandwidth,overrideWave:stimulus.signal};
  }
  return timing => solveCircuit(circuit, null, timing);
}

function readSolarTopology(circuit, node, unjoined) {
  const matching = type => circuit.components.filter(part => part.type === type);
  const [panels, chargers, batteries, resistors, switches] = ['solar-panel', 'solar-charger', 'rechargeable', 'resistor', 'switch'].map(matching);
  if (panels.length !== 1 || chargers.length !== 1 || batteries.length !== 1) return { issue: 'solar-incomplete' };
  const [panel] = panels, [charger] = chargers, [battery] = batteries, [load] = resistors, [toggle] = switches;
  if (resistors.length > 1 || switches.length > 1 || Boolean(load) !== Boolean(toggle) ||
    circuit.components.some(({ type }) => !['solar-panel', 'solar-charger', 'rechargeable', 'resistor', 'switch', 'ground'].includes(type))) {
    return { issue: 'solar-topology' };
  }
  const [vin, output, reference] = ['in', 'out', 'low'].map(pin => node(endpoint(charger.id, pin)));
  const [pvPlus, pvMinus] = ['p', 'n'].map(pin => node(endpoint(panel.id, pin)));
  const [batPlus, batMinus] = ['p', 'n'].map(pin => node(endpoint(battery.id, pin)));
  if (new Set([vin, output, reference]).size !== 3 || pvPlus === pvMinus || batPlus === batMinus) return { issue: 'solar-short' };
  if ((pvPlus === reference && pvMinus === vin) || (batPlus === reference && batMinus === output)) return { issue: 'solar-polarity' };
  if (pvPlus !== vin || pvMinus !== reference || batPlus !== output || batMinus !== reference) return { issue: 'solar-open' };
  let loadSign = 0, openLoadNode = null;
  if (load) {
    const loadPins = ['a', 'b'].map(pin => unjoined(endpoint(load.id, pin)));
    const switchPins = ['a', 'b'].map(pin => unjoined(endpoint(toggle.id, pin)));
    const ground = unjoined(endpoint(charger.id, 'low'));
    const feed = unjoined(endpoint(charger.id, 'out'));
    const loadGround = loadPins.indexOf(ground);
    const switchFeed = switchPins.indexOf(feed);
    if (loadGround < 0 || switchFeed < 0 || loadPins[1 - loadGround] !== switchPins[1 - switchFeed] ||
      [ground, feed].includes(loadPins[1 - loadGround])) return { issue: 'solar-open' };
    loadSign = loadGround === 1 ? 1 : -1;
    if (!toggle.closed) openLoadNode = node(endpoint(load.id, loadGround === 1 ? 'a' : 'b'));
  }
  return { panel, charger, battery, load, toggle, vin, output, reference, openLoadNode, loadSign,
    loadOhms: toggle?.closed ? load.ohms : Infinity };
}

function solveWithSolar(circuit, keys, net, topologyNet, graph, isAmmeter, solarState) {
  const topology = readSolarTopology(circuit, key => net.find(key), key => topologyNet.find(key));
  const { issue, panel, charger, battery, load, toggle, vin, output, reference, openLoadNode, loadSign, loadOhms } = topology;
  const meter = circuit.meter;
  const warnings = issue ? [{ code: issue }] : [];
  const solar = issue ? null : solveSolarOperatingPoint(panel, solarState ?? initialSolarCharge(battery.initialSoc), loadOhms);
  const parts = new Map(), injection = new Map(), volts = new Map();
  if (solar) {
    volts.set(reference, 0).set(vin, solar.panelVoltage).set(output, solar.voltage);
    if (openLoadNode !== null) volts.set(openLoadNode, 0);
    const branch = (part, from, to, current, voltage) => {
      injectBranch(injection, endpoint(part.id, from), endpoint(part.id, to), current);
      parts.set(part.id, { current, voltage, power: current * voltage });
    };
    branch(panel, 'p', 'n', -solar.panelCurrent, solar.panelVoltage);
    branch(charger, 'out', 'low', -solar.outputCurrent, solar.voltage);
    injectBranch(injection, endpoint(charger.id, 'in'), endpoint(charger.id, 'low'), solar.panelCurrent);
    branch(battery, 'p', 'n', solar.batteryCurrent, solar.voltage);
    if (load) branch(load, 'a', 'b', loadSign * solar.loadCurrent, loadSign * solar.loadCurrent * load.ohms);
    if (toggle) parts.set(toggle.id, { current: solar.loadCurrent, voltage: toggle.closed ? 0 : solar.voltage, power: 0 });
  }
  const nodeVolts = new Map(keys.map(key => [key, volts.get(net.find(key)) ?? null]));
  const voltageBetween = (a, b) => {
    const first = nodeVolts.get(a), second = b === groundKey ? 0 : nodeVolts.get(b);
    return Number.isFinite(first) && Number.isFinite(second) ? first - second : null;
  };
  const currents = solar ? bridgeCurrents(graph, injection, key => volts.has(net.find(key))) : new Map();
  const wireCurrents = new Map(circuit.wires.map(wire => [wire.id, currents.get(`w:${wire.id}`) ?? null]));
  const readMeter = () => {
    if (!meter) return null;
    if (meter.port !== meterPort(meter.mode)) return meterReading('wrong-port');
    if (!meter.red || !meter.black) return meterReading('missing-probes');
    if (issue === 'solar-short') return meterReading('short');
    if (!solar) return meterReading('indeterminate');
    const value = isAmmeter ? currents.get(meterEdge) : meter.mode === 'voltage' ? voltageBetween(meter.red, meter.black) : null;
    return Number.isFinite(value) ? meterReading('ok', value) : meterReading('indeterminate');
  };
  return { parts, nodeVolts, wireCurrents, probe: voltageBetween(circuit.probe.p, circuit.probe.n ?? groundKey),
    meter: readMeter(), warnings, voltageBetween, junctionStates: new Map(),
    solar: solar && { ...solar, topology, soc: solarState?.soc ?? battery.initialSoc } };
}

function solveCircuit(circuit, defect, { voltages = new Map(), currents = new Map(), relayPositions = new Map(), timerStates = new Map(), boardStates, junctionSeed,
  dt = 0, time = 0, beforeEdge = false, solarState, driveStates } = {}) {
  const broken = defect && circuit.components.find(c => c.id === defect.component);
  if (defect) {
    const valid = broken?.type === 'resistor'
      ? ['resistor-open', 'resistor-short'].includes(defect.kind) || (defect.kind === 'resistor-drift' && resistanceValid(defect.ohms))
      : (broken?.type === 'switch' && defect.kind === 'switch-open') || (broken?.type === 'led' && defect.kind === 'led-open');
    if (!valid) throw new Error('fault');
  }
  const openResistor = defect?.kind === 'resistor-open' ? broken.id : null;
  const shortResistor = defect?.kind === 'resistor-short' ? broken.id : null;
  const openLed = defect?.kind === 'led-open' ? broken.id : null;
  const switches = circuit.components.filter(c => c.type === 'switch').map(c => ({
    ...c, closed: c.closed && !(defect?.kind === 'switch-open' && c.id === broken.id)
  }));
  const contacts = circuit.components.filter(c => c.type === 'changeover').map(c => ({
    id: `s:${c.id}`, a: endpoint(c.id, 'c'), b: endpoint(c.id, c.position === 'charge' ? 'a' : 'b')
  }));
  const idleContacts = new Set(circuit.components.filter(c => c.type === 'changeover')
    .map(c => endpoint(c.id, c.position === 'charge' ? 'b' : 'a')));
  const micros = circuit.components.filter(c => Object.hasOwn(boards, c.type));
  for (const item of micros) for (const pin of types[item.type]) idleContacts.add(endpoint(item.id, pin));
  const relays = circuit.components.filter(c => c.type === 'relay').map(c => {
    const position = relayPositions.get(c.id) ? 'no' : 'nc';
    idleContacts.add(endpoint(c.id, position === 'no' ? 'nc' : 'no'));
    return { id: `k:${c.id}`, a: endpoint(c.id, 'com'), b: endpoint(c.id, position), position };
  });
  const meter = circuit.meter;
  const complete = meter?.red != null && meter.black != null;
  const isAmmeter = complete && meter.mode === 'current' && meter.port === meterPort(meter.mode);
  const keys = endpoints(circuit);
  const net = new NodeSets([...keys, groundKey]);
  const ideal = new Map([...keys, groundKey].map(key => [key, []]));
  const grounds = circuit.components.filter(c => c.type === 'ground');
  const joins = [
    ...circuit.wires.map(w => ({ ...w, id: `w:${w.id}` })),
    ...grounds.map(c => ({ id: `g:${c.id}`, a: endpoint(c.id, 'g'), b: groundKey })),
    ...switches.filter(c => c.closed).map(c => ({ id: `s:${c.id}`, a: endpoint(c.id, 'a'), b: endpoint(c.id, 'b') })),
    ...contacts, ...relays
  ];
  if (shortResistor) joins.push({ id: `f:${shortResistor}`, a: endpoint(shortResistor, 'a'), b: endpoint(shortResistor, 'b') });
  if (isAmmeter) joins.push({ id: meterEdge, a: meter.red, b: meter.black });
  for (const edge of joins) {
    net.join(edge.a, edge.b);
    addEdge(ideal, edge);
  }
  if (hasSolarCharge(circuit)) {
    const topologyNet = new NodeSets([...keys, groundKey]);
    for (const edge of joins) if (!edge.id.startsWith('s:')) topologyNet.join(edge.a, edge.b);
    return solveWithSolar(circuit, keys, net, topologyNet, ideal, isAmmeter, solarState);
  }
  const ref = net.find(groundKey);
  const pinNodes = new Map(keys.map(key => [key, net.find(key)]));
  const islands = new NodeSets([...new Set(pinNodes.values())]);
  const groups = new Map();
  const electrical = circuit.components.filter(c => ['battery', 'generator'].includes(c.type) || (c.type === 'resistor' && c.id !== openResistor && c.id !== shortResistor)).map(c => {
    const source = c.type !== 'resistor';
    const pa = endpoint(c.id, source ? 'p' : 'a');
    const pb = endpoint(c.id, source ? 'n' : 'b');
    const a = pinNodes.get(pa), b = pinNodes.get(pb);
    islands.join(a, b);
    const ohms = defect?.kind === 'resistor-drift' && c.id === broken.id ? defect.ohms : c.ohms;
    return { ...c, ohms, a, b, pa, pb, voltage: c.type === 'generator' ? signalVoltage(c.signal, time, beforeEdge) : c.volts };
  });
  const nodesFor = edge => ({ ...edge, a: pinNodes.get(edge.pa), b: pinNodes.get(edge.pb) });
  const gpio = micros.flatMap(item => boardBiases(item, boardStates?.get(item.id), time, beforeEdge)
    .map(({ pin, voltage, ohms, output }) => {
      const branch = nodesFor({ item, pin, bias: voltage, ohms, output, pa: endpoint(item.id, pin), pb: endpoint(item.id, 'g') });
      islands.join(branch.a, branch.b);
      return branch;
    }));
  const capacitors = circuit.components.filter(c => c.type === 'capacitor').map(c => {
    const item = nodesFor({ ...c, pa: endpoint(c.id, 'a'), pb: endpoint(c.id, 'b'), farads: c.microfarads * 1e-6, voltage: voltages.get(c.id) ?? 0 });
    islands.join(item.a, item.b);
    return item;
  });
  const fixed = new Map();
  const inductors = circuit.components.filter(c => magneticTypes.includes(c.type)).map(c => {
    const item = nodesFor({ ...c, pa: endpoint(c.id, 'a'), pb: endpoint(c.id, 'b'), ohms: c.coilOhms ?? 0, current: currents.get(c.id) ?? 0 });
    if (dt > 0) islands.join(item.a, item.b);
    else injectBranch(fixed, item.a, item.b, item.current);
    return item;
  });
  const devices = circuit.components.filter(c => semiconductorTypes.includes(c.type) && c.id !== openLed).map(component => {
    const junctions = junctionModel(component).map(j => ({ ...nodesFor(j), branches: j.branches.map(nodesFor) }));
    for (const j of junctions) islands.join(j.a, j.b);
    return { component, junctions };
  });
  const controllers = circuit.components.filter(c => integratedTypes.includes(c.type)).map(({ id, type, opampModel }) => {
    const terminals = Object.fromEntries(types[type].map(pin => [pin, endpoint(id, pin)]));
    const pins = Object.fromEntries(Object.entries(terminals).map(([pin, key]) => [pin, pinNodes.get(key)]));
    const available = ideal.get(terminals.high).length && ideal.get(terminals.low).length
      && islands.find(pins.high) === islands.find(pins.low);
    const driver = type === 'opamp' && opampModel === 'rail' ? railDriver(driveStates?.get(id), dt) : null;
    return { id, type, pins, terminals, available, driver, timer: timerStates.get(id) ?? initialTimer() };
  });
  // Potential output connections give the nonlinear solve a single matrix.
  // The active connections determine voltage references after it converges.
  for (const device of controllers.filter(c => c.available)) {
    const { pins, type } = device;
    islands.join(pins.out, pins.low);
    if (type === 'timer555') { islands.join(pins.ctrl, pins.low); islands.join(pins.dis, pins.low); }
  }
  for (const node of pinNodes.values()) {
    const group = islands.find(node);
    if (!groups.has(group)) groups.set(group, { nodes: new Set(), resistors: [], sources: [], junctions: [], devices: [], capacitors: [], inductors: [], channels: [], controllers: [] });
    groups.get(group).nodes.add(node);
  }
  for (const item of electrical) groups.get(islands.find(item.a))[item.type === 'resistor' ? 'resistors' : 'sources'].push(item);
  for (const branch of gpio) groups.get(islands.find(branch.a)).resistors.push(branch);
  for (const item of capacitors) groups.get(islands.find(item.a)).capacitors.push(item);
  for (const device of controllers.filter(c => c.available)) groups.get(islands.find(device.pins.low)).controllers.push(device);
  for (const item of inductors) {
    const first = islands.find(item.a), second = islands.find(item.b);
    groups.get(first).inductors.push(item);
    if (first !== second) groups.get(second).inductors.push(item);
  }
  for (const device of devices) {
    const group = groups.get(islands.find(device.junctions[0].a));
    group.junctions.push(...device.junctions);
    group.devices.push(device);
    if (device.component.type === 'mosfet') {
      const [g, d, s] = ['g', 'd', 's'].map(pin => pinNodes.get(endpoint(device.component.id, pin)));
      if (islands.find(g) === islands.find(s)) group.channels.push({ g, d, s });
    }
  }
  const warnings = [];
  if (!grounds.length) warnings.push({ code: 'ground' });
  const absolute = new Map();
  const relative = new Map();
  const knownRoots = new Map();
  const amps = new Map();
  const badNets = new Set();
  const faults = new Map();
  const readings = new Map();
  const icReadings = new Map();
  const junctionStates = new Map();
  const conducting = dt === 0 && inductors.some(item => Math.abs(item.current) > currentTolerance)
    ? new NodeSets([...new Set(pinNodes.values())]) : null;
  let floating = 0;
  const ambiguousCapacitors = new Set();
  for (const [group, { nodes: entries, resistors, sources, junctions, devices: localDevices,
    capacitors: localCaps, inductors: localInductors, channels, controllers: localControllers }] of groups) {
    const nodes = [...entries];
    if (!entries.has(ref) && !(nodes.length === 1 && idleContacts.has(nodes[0]) && !ideal.get(nodes[0]).length)) floating += nodes.length;
    const constraints = sourceConstraints(dt > 0 ? sources : [...sources, ...localCaps], nodes);
    warnings.push(...constraints.warnings);
    const fault = constraints.warnings.find(w => ['short', 'conflict', 'capacitor-conflict'].includes(w.code));
    if (fault) { faults.set(group, fault.code); continue; }
    const computed = solveIsland(nodes, resistors, constraints.independent, entries.has(ref) ? ref : nodes[0], junctions, null, localCaps, dt,
      { inductors: dt > 0 ? localInductors : [], fixed: dt === 0 ? fixed : null, channels, controllers: localControllers, junctionSeed });
    if (!computed) {
      const code = localControllers.length ? 'ic-unstable' : junctions.length ? 'nonconvergent' : 'singular';
      if (localControllers.length) warnings.push(...localControllers.map(({ id }) => ({ code, id })));
      else warnings.push({ code });
      faults.set(group, code);
      continue;
    }
    const measurements = localDevices.map(({ component, junctions: deviceJunctions }) => {
      const measurement = { component, ...deviceReadings(deviceJunctions, computed.volts) };
      if (component.type === 'mosfet') {
        const [g, d, s] = ['g', 'd', 's'].map(pin => endpoint(component.id, pin));
        const volts = pin => computed.volts.get(pinNodes.get(pin));
        const referenced = !computed.roots || computed.roots.find(pinNodes.get(g)) === computed.roots.find(pinNodes.get(s));
        const gateVoltage = referenced && computed.volts.has(pinNodes.get(g)) ? volts(g) - volts(s) : null;
        const channel = channelOn(gateVoltage);
        const channelCurrent = channel ? (volts(d) - volts(s)) / mosfet.onResistance : 0;
        const incoming = new Map(measurement.incoming);
        incoming.set(d, incoming.get(d) + channelCurrent);
        incoming.set(s, incoming.get(s) - channelCurrent);
        Object.assign(measurement, { gateVoltage, channel, incoming: [...incoming] });
        if (gateVoltage === null) warnings.push({ code: 'gate-floating', id: component.id });
      }
      return measurement;
    });
    const invalid = measurements.filter(({ component, incoming }) => incoming.some(([, current]) => Math.abs(current) > limits[component.type]));
    if (invalid.length) {
      warnings.push(...invalid.map(({ component }) => ({ code: 'overcurrent', id: component.id })));
      faults.set(group, 'overcurrent');
      continue;
    }
    const overheated = measurements.filter(({ component }) => component.type === 'zener').filter(({ incoming, component }) => {
      const pin = endpoint(component.id, 'a');
      const volts = computed.volts.get(pinNodes.get(pin)) - computed.volts.get(pinNodes.get(endpoint(component.id, 'k')));
      return Math.abs(volts * incoming.find(([key]) => key === pin)[1]) > zenerPowerLimit;
    });
    if (overheated.length) {
      warnings.push(...overheated.map(({ component }) => ({ code: 'zener-power', id: component.id })));
      faults.set(group, 'zener-power');
      continue;
    }
    const controls = localControllers.map((device, i) => {
      const state = computed.ic[i];
      const volts = pin => computed.volts.get(device.pins[pin]);
      const branches = icBranches(device.type, state.driverMode ?? state.region, state.dischargeLimited, device.driver).filter(branch => branch.connected).map(branch => {
        const command = branch.dependent ? (branch.controlGain ?? opampGain) * (volts('plus') - volts('minus')) : 0;
        return { ...branch, current: (volts(branch.from) - volts(branch.reference ?? branch.to) - command) * branch.gain + (branch.bias ?? 0) };
      });
      return { device, state, branches };
    });
    const conflicts = controls.filter(item => item.device.type !== 'regulator'
      && item.branches.some(branch => branch.from === 'out' && Math.abs(branch.current) > outputCurrentLimit));
    if (conflicts.length) {
      warnings.push(...conflicts.map(({ device }) => ({ code: 'ic-output-conflict', id: device.id })));
      faults.set(group, 'ic-output-conflict');
      continue;
    }
    for (const control of controls) icReadings.set(control.device.id, control);
    if (conducting) {
      for (const item of [...resistors, ...sources, ...localCaps]) conducting.join(item.a, item.b);
      for (const item of junctions) if (computed.volts.get(item.a) - computed.volts.get(item.b) >= item.knee - 1e-10) {
        for (const { a, b } of item.branches) conducting.join(a, b);
      }
      for (const { g, d, s } of channels) {
        if (channelOn(computed.volts.get(g) - computed.volts.get(s))) conducting.join(d, s);
      }
      for (const { device, branches } of controls) for (const { from, to } of branches) {
        conducting.join(device.pins[from], device.pins[to]);
      }
    }
    for (const measurement of measurements) readings.set(measurement.component.id, measurement);
    for (const [i, junction] of junctions.entries()) junctionStates.set(junction.key, computed.active[i]);
    for (const [node, volts] of computed.volts) {
      relative.set(node, volts);
      if (computed.roots) knownRoots.set(node, computed.roots.find(node));
      if (entries.has(ref) && (!computed.roots || computed.roots.find(ref) === computed.roots.find(node))) absolute.set(node, volts);
    }
    for (const [id, current] of computed.amps) if (!constraints.ambiguous.has(id)) amps.set(id, current);
    if (localCaps.some(c => constraints.ambiguous.has(c.id))) ambiguousCapacitors.add(group);
    for (const source of sources.filter(s => constraints.ambiguous.has(s.id))) {
      badNets.add(source.a); badNets.add(source.b);
    }
  }
  if (conducting) {
    // A fixed inductor current needs a physical return path at a switching
    // instant. Reverse leakage used to regularize junctions cannot supply it.
    const balances = new Map();
    for (const [node, current] of fixed) {
      const root = conducting.find(node);
      balances.set(root, (balances.get(root) ?? 0) + current);
    }
    for (const item of inductors) {
      if (Math.abs(item.current) <= currentTolerance) continue;
      const nodes = [item.a, item.b];
      if (nodes.some(node => Math.abs(balances.get(conducting.find(node)) ?? 0) > currentTolerance)) {
        warnings.push({ code: 'inductor-open', id: item.id });
        for (const node of nodes) if (!faults.has(islands.find(node))) faults.set(islands.find(node), 'inductor-open');
      }
    }
  }
  if (floating && grounds.length) warnings.push({ code: 'floating', count: floating });
  const validNode = node => relative.has(node) && !faults.has(islands.find(node));
  const difference = (pa, pb) => {
    if (!pinNodes.has(pa)) return null;
    const a = pinNodes.get(pa);
    const b = pb === groundKey ? ref : pinNodes.get(pb);
    if (!validNode(a) || !validNode(b) || islands.find(a) !== islands.find(b) || knownRoots.get(a) !== knownRoots.get(b)) return null;
    return relative.get(a) - relative.get(b);
  };
  const parts = new Map();
  const injection = new Map();
  const passiveInjection = isAmmeter ? new Map() : null;
  for (const { id, type, pa, pb, ohms } of electrical) {
    const voltage = difference(pa, pb);
    const current = voltage === null ? null : type === 'resistor' ? voltage / ohms : amps.get(id) ?? null;
    parts.set(id, { voltage, current, power: voltage === null || current === null ? null : voltage * current });
    if (current === null) continue;
    injectBranch(injection, pa, pb, current);
    if (type === 'resistor' && passiveInjection) injectBranch(passiveInjection, pa, pb, current);
  }
  for (const branch of gpio) {
    const { item, pin, pa, pb, ohms, bias, output } = branch;
    const voltage = difference(pa, pb);
    if (voltage === null) continue;
    const current = (voltage - bias) / ohms;
    if ((output || pin === 'vcc') && Math.abs(current) > boards[item.type].outputLimit) {
      warnings.push({ code: 'gpio-current', id: `${item.id} · ${boardPinLabel(item.type, pin)}` });
    }
    injectBranch(injection, pa, pb, current);
    if (passiveInjection) injectBranch(passiveInjection, pa, pb, current);
  }
  for (const { id, type, powered } of micros) {
    const ground = endpoint(id, 'g');
    const pins = new Map(types[type].filter(pin => pin !== 'g').map(pin => [pin, difference(endpoint(id, pin), ground)]));
    for (const [pin, voltage] of pins) {
      if (voltage !== null && (voltage < -.05 || voltage > boards[type].voltage + .05)) {
        warnings.push({ code: 'gpio-voltage', id: `${id} · ${boardPinLabel(type, pin)}` });
      }
    }
    parts.set(id, { voltage: pins.get('vcc'), current: null, power: null, pins, powered });
  }
  for (const item of capacitors) {
    const { id, pa, pb, a, b, farads } = item;
    const voltage = difference(pa, pb);
    const rawCurrent = voltage === null ? null : a === b ? 0 : dt > 0 ? (voltage - item.voltage) * farads / dt : amps.get(id) ?? null;
    const current = rawCurrent === 0 ? 0 : rawCurrent;
    parts.set(id, { voltage, current, power: current === null ? null : voltage * current });
    if (current === null) continue;
    injectBranch(injection, pa, pb, current);
    if (passiveInjection) injectBranch(passiveInjection, pa, pb, current);
  }
  for (const item of inductors) {
    const { id, pa, pb, a, b } = item;
    const voltage = difference(pa, pb);
    const valid = validNode(a) && validNode(b);
    const { conductance, history } = inductorCompanion(item, dt);
    const current = valid ? history + conductance * (voltage ?? 0) : null;
    parts.set(id, { voltage, current, power: voltage === null || current === null ? null : voltage * current });
    if (current === null) continue;
    injectBranch(injection, pa, pb, current);
    if (passiveInjection) injectBranch(passiveInjection, pa, pb, current);
  }
  for (const { component: { id, type } } of devices) {
    const state = readings.get(id);
    const prefix = pin => endpoint(id, pin);
    const bjt = type === 'npn' || type === 'pnp';
    const fet = type === 'mosfet';
    const positive = prefix(bjt ? 'c' : fet ? 'd' : 'a');
    const voltage = difference(positive, prefix(bjt ? 'e' : fet ? 's' : 'k'));
    if (!state || voltage === null) { parts.set(id, { voltage: null, current: null, power: null }); continue; }
    const currentAt = new Map(state.incoming);
    const current = currentAt.get(positive);
    const baseVoltage = bjt ? difference(prefix('b'), prefix('e')) : null;
    const baseCurrent = bjt ? currentAt.get(prefix('b')) : 0;
    const [forward, reverse] = state.junctionAmps.map(amps => amps > 1e-10);
    const region = bjt ? forward ? reverse ? 'saturation' : 'active' : reverse ? 'reverse-active' : 'cutoff'
      : fet ? state.gateVoltage === null ? 'gate-floating' : state.channel ? 'channel-on' : forward ? 'body-diode' : 'cutoff'
        : forward ? 'forward' : type === 'zener' && reverse ? 'breakdown' : 'blocked';
    parts.set(id, { voltage, current, power: voltage * current + baseVoltage * baseCurrent, region,
      ...(bjt ? { baseVoltage, baseCurrent, emitterCurrent: currentAt.get(prefix('e')) } : {}),
      ...(fet ? { gateVoltage: state.gateVoltage, gateCurrent: 0 } : {}) });
    for (const [key, current] of state.incoming) {
      const incoming = -current;
      injection.set(key, (injection.get(key) ?? 0) + incoming);
      if (passiveInjection) passiveInjection.set(key, (passiveInjection.get(key) ?? 0) + incoming);
    }
  }
  for (const device of controllers) {
    const { id, type, terminals, available, pins } = device;
    const reading = icReadings.get(id);
    if (!available) warnings.push({ code: 'ic-supply', id });
    if (!reading || !validNode(pins.low)) {
      parts.set(id, { voltage: null, current: null, power: null, region: available ? 'undefined-input' : 'unpowered' });
      continue;
    }
    const { state, branches } = reading;
    if (state.region === 'unpowered') warnings.push({ code: 'ic-supply', id });
    if (state.region === 'undefined-input') warnings.push({ code: 'ic-input', id });
    const voltage = difference(terminals.out, terminals.low);
    const output = branches.find(branch => branch.from === 'out');
    const measured = output ? -output.current : type === 'regulator' ? 0 : null;
    const current = type === 'regulator' && Math.abs(measured) < currentTolerance ? 0 : measured;
    const power = voltage === null || current === null ? null : (type === 'regulator' ? state.supply - voltage : voltage) * current;
    if (device.driver && state.driverMode && power !== null) {
      const supplyCurrent = railSpec.idle + Math.max(current,0);
      const supplyPower = supplyCurrent * state.supply;
      const dissipation = supplyPower - power;
      if (state.currentLimited) warnings.push({code:'opamp-limit',id});
      parts.set(id, { ...state, voltage, current, power, supplyCurrent, supplyPower, dissipation });
    } else parts.set(id, { ...state, voltage, current, power });
    for (const branch of branches) {
      injectBranch(injection, terminals[branch.from], terminals[branch.to], branch.current);
      if (passiveInjection) injectBranch(passiveInjection, terminals[branch.from], terminals[branch.to], branch.current);
    }
  }
  const calculated = bridgeCurrents(ideal, injection, key => validNode(net.find(key)) && !badNets.has(net.find(key)));
  if (openResistor) parts.set(openResistor, { voltage: difference(endpoint(openResistor, 'a'), endpoint(openResistor, 'b')), current: 0, power: 0 });
  if (shortResistor) parts.set(shortResistor, { voltage: difference(endpoint(shortResistor, 'a'), endpoint(shortResistor, 'b')), current: calculated.get(`f:${shortResistor}`) ?? null, power: 0 });
  if (openLed) parts.set(openLed, { voltage: difference(endpoint(openLed, 'a'), endpoint(openLed, 'k')), current: 0, power: 0, region: 'blocked' });
  for (const c of switches) {
    parts.set(c.id, {
      voltage: difference(endpoint(c.id, 'a'), endpoint(c.id, 'b')),
      current: c.closed ? calculated.get(`s:${c.id}`) ?? null : 0,
      power: 0
    });
  }
  for (const contact of contacts) {
    parts.set(contact.id.slice(2), { voltage: difference(contact.a, contact.b), current: calculated.get(contact.id) ?? null, power: 0 });
  }
  for (const contact of relays) Object.assign(parts.get(contact.id.slice(2)), {
    position: contact.position, contactCurrent: calculated.get(contact.id) ?? null
  });
  const nodeVolts = new Map(keys.map(key => [key, validNode(pinNodes.get(key)) ? absolute.get(pinNodes.get(key)) ?? null : null]));
  const wireCurrents = new Map(circuit.wires.map(w => [w.id, calculated.get(`w:${w.id}`) ?? null]));
  const probe = circuit.probe.p === null ? null : difference(circuit.probe.p, circuit.probe.n ?? groundKey);

  function readMeter() {
    if (!meter) return null;
    if (meter.port !== meterPort(meter.mode)) return meterReading('wrong-port');
    if (!complete) return meterReading('missing-probes');
    const a = pinNodes.get(meter.red), b = pinNodes.get(meter.black);
    const first = islands.find(a), second = islands.find(b);
    if (['resistance', 'continuity', 'diode'].includes(meter.mode)) return passiveReading(meter.mode, a, b, groups.get(first), groups.get(second), parts);
    const fault = faults.get(first) ?? faults.get(second);
    if (fault) return meterReading(fault);
    if (!isAmmeter) {
      const volts = difference(meter.red, meter.black);
      return volts === null ? meterReading('indeterminate') : meterReading('ok', volts);
    }
    if (ambiguousCapacitors.has(first)) return meterReading('indeterminate');
    // Source currents can redistribute along loops of ideal conductors and sources.
    // A meter edge that cuts this graph has a unique current from passive device injections.
    for (const source of groups.get(first).sources) addEdge(ideal, { id: `b:${source.id}`, a: source.pa, b: source.pb });
    const current = bridgeCurrents(ideal, passiveInjection, key => relative.has(net.find(key))).get(meterEdge);
    return current === undefined ? meterReading('indeterminate') : meterReading('ok', current);
  }

  return { parts, nodeVolts, wireCurrents, probe, meter: readMeter(), warnings, voltageBetween: difference, junctionStates };
}
