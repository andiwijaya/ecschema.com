import assert from 'node:assert/strict';
import test from 'node:test';
import { emptyCircuit, erase, exportCircuit, importCircuit, part, readSaved, saveCircuit, wire } from '../lab-assets/model.mjs';
import { layout } from '../lab-assets/schematic.mjs';
import { scopeMeasurements, scopeWindow } from '../lab-assets/scope.mjs';
import { solve } from '../lab-assets/solver.mjs';
import { templateCircuit } from '../lab-assets/templates.mjs';
import { TransientRun } from '../lab-assets/transient.mjs';

const near = (actual, target, error = .00001) =>
  assert.ok(Number.isFinite(actual) && Math.abs(actual - target) <= error, `${actual} ≉ ${target}`);
function add(circuit, type) {
  const item = part(circuit, type, 100, 100);
  circuit.components.push(item);
  return item;
}
const pick = (circuit, id) => circuit.components.find(item => item.id === id);
const toggle = (circuit, closed) => { pick(circuit, 'S1').closed = closed; };
const ic = (result, id = 'U1') => result.parts.get(id);

function advance(circuit, run, end, tick = 100) {
  let result;
  while (run.elapsed < end) {
    const step = run.advance(circuit, Math.min(tick, end - run.elapsed));
    assert.ok(step.advanced, JSON.stringify(step.result.warnings));
    result = step.result;
  }
  return result;
}
const measures = (circuit, run, ch = 'ch1') => scopeMeasurements(scopeWindow(run.scopeSamples, circuit.scope).points, ch, true);

test('all six gates follow their truth tables as powered electrical components', () => {
  for (const [type, outputs] of [
    ['not', [true, true, false, false]], ['and', [false, false, false, true]],
    ['or', [false, true, true, true]], ['nand', [true, true, true, false]],
    ['nor', [true, false, false, false]], ['xor', [false, true, true, false]]
  ]) {
    const circuit = templateCircuit('logic-truth-table');
    if (type === 'not') circuit.wires = circuit.wires.filter(w => ![w.a, w.b].includes('U1:b'));
    pick(circuit, 'U1').type = type;
    for (let mask = 0; mask < 4; mask++) {
      toggle(circuit, Boolean(mask & 2));
      pick(circuit, 'S2').closed = Boolean(mask & 1);
      const result = solve(circuit);
      assert.equal(ic(result).region, outputs[mask] ? 'output-high' : 'output-low');
      near(ic(result).voltage, outputs[mask] ? 12 : 0, .001);
      near(result.parts.get('LED1').current, outputs[mask] ? 10 / 2200.1 : 0, .00001);
    }
  }
});

test('logic bands, lost references, feedback and output conflicts have explicit outcomes', () => {
  const circuit = emptyCircuit('Gate thresholds');
  const battery = add(circuit, 'battery'), ground = add(circuit, 'ground'), source = add(circuit, 'generator');
  const first = add(circuit, 'not'), second = add(circuit, 'not'), third = add(circuit, 'not');
  wire(circuit, `${battery.id}:n`, `${ground.id}:g`);
  wire(circuit, `${source.id}:n`, `${ground.id}:g`);
  for (const { id } of [first, second, third]) {
    wire(circuit, `${id}:high`, 'B1:p');
    wire(circuit, `${id}:low`, 'G1:g');
  }
  wire(circuit, 'FG1:p', 'U1:a'); wire(circuit, 'U1:out', 'U2:a'); wire(circuit, 'U2:out', 'U3:a');
  for (const [input, output] of [[3.6, 'output-high'], [8.4, 'output-low'], [6, 'undefined-input']]) {
    source.signal.offset = input;
    const first = solve(circuit);
    assert.equal(ic(first, 'U3').region, output);
    circuit.components.reverse();
    const reversed = solve(circuit);
    assert.equal(ic(reversed, 'U3').region, output);
    if (input === 6) assert.equal(reversed.voltageBetween('U3:out', 'G1:g'), null);
  }
  erase(circuit, 'component', source.id);
  assert.equal(ic(solve(circuit)).inputA, null);
  wire(circuit, 'U1:out', 'U1:a');
  assert.ok(solve(circuit).warnings.some(warning => warning.code === 'ic-unstable'));
  circuit.wires.pop();
  wire(circuit, 'U1:a', 'G1:g'); wire(circuit, 'U1:out', 'G1:g');
  assert.ok(solve(circuit).warnings.some(warning => warning.code === 'ic-output-conflict'));
});

test('comparator switches around its setpoint and follower remains stable with feedback and load', () => {
  const comparator = templateCircuit('opamp-comparator');
  near(ic(solve(comparator, null, { time: .25 })).voltage, 12);
  near(ic(solve(comparator, null, { time: .75 })).voltage, 0);
  near(ic(solve(comparator, null, { time: 0 })).voltage, 0, .000001);
  const follower = templateCircuit('opamp-voltage-follower');
  const load = add(follower, 'resistor');
  wire(follower, `${load.id}:a`, 'U1:out'); wire(follower, `${load.id}:b`, 'G1:g');
  for (const [time, target] of [[.25, 8], [.75, 4]]) {
    const result = solve(follower, null, { time });
    const amp = ic(result);
    assert.equal(amp.region, 'linear');
    near(amp.voltage, target, .0001);
    near(amp.current, result.parts.get(load.id).current);
  }
  const former = follower.wires.filter(w => [w.a, w.b].includes('U1:high'));
  erase(follower, 'wire', former[0].id);
  assert.equal(ic(solve(follower)).region, 'unpowered');
  const inverted = templateCircuit('opamp-comparator');
  for (const w of inverted.wires) {
    const swap = pin => pin === 'U1:high' ? 'U1:low' : pin === 'U1:low' ? 'U1:high' : pin;
    w.a = swap(w.a); w.b = swap(w.b);
  }
  assert.equal(ic(solve(inverted)).region, 'unpowered');
});

test('astable timing comes from R and C and preserves voltage at each threshold', () => {
  const circuit = templateCircuit('555-enabled-blink');
  circuit.scope.ch2 = '@timing';
  const run = new TransientRun();
  const initial = run.synchronize(circuit);
  near(initial.parts.get('C1').voltage, 0);
  near(ic(initial).control, 8);
  assert.equal(ic(initial).region, 'output-high');
  advance(circuit, run, 3600, 67);
  const transitions = run.scopeSamples.flatMap((p, i, samples) => {
    const prior = samples[i - 1];
    if (!prior || prior.time !== p.time || Math.abs(prior.ch1 - p.ch1) < 6) return [];
    near(prior.ch2, p.ch2, .000001);
    near(p.ch2, p.ch1 < 6 ? 8 : 4, .001);
    return [p];
  });
  near(transitions[0].time, .57 * Math.log(3), .001);
  const measured = measures(circuit, run);
  near(measured.period, .720873, .001);
  near(measured.frequency, 1.3872, .003);
  near(measured.high, .395094, .001);
  near(measured.duty, 54.8077, .1);
  pick(circuit, 'C1').microfarads = 20;
  circuit.scope.timeDiv = .5;
  const slow = new TransientRun();
  slow.synchronize(circuit);
  advance(circuit, slow, 7400);
  near(measures(circuit, slow).period, measured.period * 2, .002);
});

test('the permission switch stops CH2 and the LED without resetting the 555 or its capture', () => {
  const circuit = templateCircuit('555-enabled-blink');
  const run = new TransientRun();
  run.synchronize(circuit);
  const before = advance(circuit, run, 400);
  const scope = run.scopeSamples;
  near(before.parts.get('LED1').current, .00454525, 1e-8);
  toggle(circuit, false);
  const off = run.synchronize(circuit);
  assert.equal(off.parts.get('LED1').current, 0);
  near(ic(off).voltage, 12);
  near(off.parts.get('C1').voltage, before.parts.get('C1').voltage, 1e-8);
  assert.equal(run.elapsed, 400);
  assert.equal(run.scopeSamples, scope);
  assert.deepEqual(scope.slice(-2).map(p => Math.round(p.ch2)), [12, 0]);
  advance(circuit, run, 700);
  toggle(circuit, true);
  const resumed = run.synchronize(circuit);
  assert.equal(ic(resumed).region, 'output-low');
  assert.equal(resumed.parts.get('LED1').current, 0);
  assert.equal(ic(advance(circuit, run, 1000), 'U2').region, 'output-high');
  circuit.scope.ch2 = 'LED1:a';
  run.synchronize(circuit);
  assert.equal(run.scopeSamples.length, 1);
});

test('monostable measures a single pulse, re-arms after release and gives RESET priority', () => {
  const circuit = templateCircuit('555-single-pulse');
  const run = new TransientRun();
  assert.equal(ic(run.synchronize(circuit)).region, 'output-low');
  advance(circuit, run, 500);
  toggle(circuit, true);
  assert.equal(ic(run.synchronize(circuit)).region, 'output-high');
  // Hold the trigger low beyond the timeout. A return to HIGH re-arms it.
  assert.equal(ic(advance(circuit, run, 2400)).region, 'output-low');
  const captured = measures(circuit, run);
  near(captured.high, 1.098612, .001);
  assert.equal(captured.duty, null);
  toggle(circuit, false);
  run.synchronize(circuit);
  toggle(circuit, true);
  assert.equal(ic(run.synchronize(circuit)).region, 'output-high');
  const reset = circuit.wires.find(w => [w.a, w.b].includes('U1:reset'));
  erase(circuit, 'wire', reset.id);
  wire(circuit, 'U1:reset', 'G1:g');
  assert.equal(ic(run.synchronize(circuit)).region, 'reset-low');
  assert.equal(ic(advance(circuit, run, 2600)).region, 'reset-low');
});

test('CTRL can change the internal references and very fast timing rejects an overfull step', () => {
  const circuit = templateCircuit('555-enabled-blink');
  const source = add(circuit, 'generator');
  source.signal.offset = 6;
  wire(circuit, 'FG1:n', 'G1:g'); wire(circuit, 'FG1:p', 'U1:ctrl');
  const run = new TransientRun();
  near(ic(run.synchronize(circuit)).control, 6);
  const changed = advance(circuit, run, 500);
  assert.ok(changed.parts.get('C1').voltage <= 6.001);
  const fast = templateCircuit('555-enabled-blink');
  pick(fast, 'R1').ohms = 250;
  pick(fast, 'R2').ohms = 250;
  pick(fast, 'C1').microfarads = 1;
  const tooFast = new TransientRun();
  tooFast.synchronize(fast);
  const rejected = tooFast.advance(fast, 100);
  assert.equal(rejected.advanced, false);
  assert.ok(rejected.result.warnings.some(warning => warning.code === 'timer-rate'));
  assert.equal(tooFast.elapsed, 0);
});

test('IC wiring is versioned, rotation preserves the pin IDs and V7 saves migrate', () => {
  const circuit = templateCircuit('555-enabled-blink');
  const original = layout(circuit).get('U1:reset');
  pick(circuit, 'U1').rotation = 90;
  assert.notEqual(layout(circuit).get('U1:reset').x, original.x);
  const data = exportCircuit(circuit);
  assert.equal(JSON.parse(data).version, 10);
  assert.deepEqual(importCircuit(data), circuit);
  const legacy = { ...templateCircuit('relay-driver'), version: 6 };
  const memory = new Map([['ecschema.circuits.v6', JSON.stringify([legacy])]]);
  const storage = { getItem: key => memory.get(key), setItem: (key, value) => memory.set(key, value) };
  saveCircuit(storage, circuit);
  const [saved, migrated] = readSaved(storage);
  assert.deepEqual(saved.scope, circuit.scope);
  assert.deepEqual(migrated.components, legacy.components);
  assert.equal(migrated.version, 10);
  erase(circuit, 'component', 'U1');
  assert.equal(circuit.scope.ch1, null);
  assert.ok(circuit.wires.every(w => [w.a, w.b].every(pin => !pin.startsWith('U1:'))));
});
