import assert from 'node:assert/strict';
import test from 'node:test';
import { performance } from 'node:perf_hooks';
import { emptyCircuit, importCircuit, exportCircuit, copy, part, wire, saveCircuit, readSaved, deleteSaved, erase, validateCircuit } from '../lab-assets/model.mjs';
import { solve, solveLinearSystem } from '../lab-assets/solver.mjs';
import { templates, templateCircuit } from '../lab-assets/templates.mjs';

function near(actual, expected) {
  assert.equal(typeof actual, 'number');
  assert.ok(Math.abs(actual - expected) <= Math.max(1e-9, Math.abs(expected) * 1e-6), `${actual} vs ${expected}`);
}

const expected = {
  'ohms-law': [[12, .012, .144]],
  series: [[4, .004, .016], [8, .004, .032]],
  parallel: [[12, .012, .144], [12, .006, .072]],
  'voltage-divider': [[6, .006, .036], [6, .006, .036]],
  switch: [[12, .012, .144]],
  'series-parallel': [[8, .008, .064], [4, .004, .016], [4, .004, .016]]
};

for (const lesson of templates.filter(item => !item.type)) {
  test(`${lesson.slug} independently matches V, I, P, KCL, KVL and power balance`, () => {
    const circuit = templateCircuit(lesson.slug);
    const result = solve(circuit);
    assert.deepEqual(result.warnings, []);
    const currentBalance = new Map();
    const flow = (a, b, i) => {
      currentBalance.set(a, (currentBalance.get(a) ?? 0) + i);
      currentBalance.set(b, (currentBalance.get(b) ?? 0) - i);
    };
    for (const [i, reference] of expected[lesson.slug].entries()) {
      const id = `R${i + 1}`;
      const value = result.parts.get(id);
      [value.voltage, value.current, value.power].forEach((item, index) => near(item, reference[index]));
      near(result.nodeVolts.get(`${id}:a`) - result.nodeVolts.get(`${id}:b`), value.voltage);
      flow(`${id}:a`, `${id}:b`, value.current);
    }
    flow('B1:p', 'B1:n', result.parts.get('B1').current);
    if (lesson.slug === 'switch') flow('S1:a', 'S1:b', result.parts.get('S1').current);
    for (const { id, a, b } of circuit.wires) {
      near(result.nodeVolts.get(a), result.nodeVolts.get(b));
      flow(a, b, result.wireCurrents.get(id));
    }
    for (const sum of currentBalance.values()) near(sum, 0);
    near(result.nodeVolts.get('B1:p') - result.nodeVolts.get('B1:n'), 12);
    near([...result.parts.values()].reduce((sum, v) => sum + v.power, 0), 0);
  });
}

test('opening a switch stops branch current and differential probe polarity is preserved', () => {
  const circuit = templateCircuit('switch');
  const s = circuit.components.find(c => c.type === 'switch');
  s.closed = false;
  circuit.probe = { p: 'S1:a', n: 'S1:b' };
  const result = solve(circuit);
  near(result.parts.get('R1').current, 0);
  near(result.parts.get('S1').current, 0);
  near(result.probe, 12);
  circuit.probe = { p: 'S1:b', n: 'S1:a' };
  near(solve(circuit).probe, -12);
});

test('missing ground and disconnected islands keep absolute potentials undefined', () => {
  const circuit = templateCircuit('ohms-law');
  erase(circuit, 'component', 'G1');
  circuit.probe = { p: 'B1:p', n: null };
  const ungrounded = solve(circuit);
  assert.equal(ungrounded.probe, null);
  assert.ok(ungrounded.warnings.some(w => w.code === 'ground'));
  assert.equal(ungrounded.nodeVolts.get('B1:p'), null);
  near(ungrounded.parts.get('R1').current, .012);
  circuit.probe.n = 'B1:n';
  near(solve(circuit).probe, 12);
  circuit.components.push(part(circuit, 'ground', 0, 0));
  assert.ok(solve(circuit).warnings.some(w => w.code === 'floating'));
});

test('shorted, conflicting and redundant sources give valid diagnostics', () => {
  const short = templateCircuit('ohms-law');
  wire(short, 'B1:p', 'B1:n');
  const faulty = solve(short);
  assert.ok(faulty.warnings.some(w => w.code === 'short'));
  assert.equal(faulty.parts.get('B1').current, null);
  assert.equal(faulty.parts.get('R1').current, null);
  const circuit = templateCircuit('ohms-law');
  circuit.components.push(part(circuit, 'battery', 0, 0));
  wire(circuit, 'B1:p', 'B2:p'); wire(circuit, 'B1:n', 'B2:n');
  const redundant = solve(circuit);
  near(redundant.parts.get('R1').current, .012);
  assert.ok(redundant.warnings.some(w => w.code === 'redundant'));
  assert.equal(redundant.parts.get('B1').current, null);
  assert.equal(redundant.parts.get('B2').current, null);
  const conflict = copy(circuit);
  conflict.wires.slice(-2).reverse().forEach(w => { w.b = w.b.endsWith(':p') ? 'B2:n' : 'B2:p'; });
  assert.ok(solve(conflict).warnings.some(w => w.code === 'conflict'));
});

test('two fixed batteries may deliver 24 V in series', () => {
  const circuit = templateCircuit('ohms-law');
  const index = circuit.wires.findIndex(w => w.a === 'B1:p');
  circuit.wires.splice(index, 1);
  circuit.components.push(part(circuit, 'battery', 0, 0));
  wire(circuit, 'B1:p', 'B2:n'); wire(circuit, 'B2:p', '@top-left');
  near(solve(circuit).parts.get('R1').voltage, 24);
});

test('wire loop currents remain undetermined and multiple ground symbols share a reference', () => {
  const circuit = templateCircuit('ohms-law');
  wire(circuit, 'B1:p', 'R1:a');
  circuit.components.push(part(circuit, 'ground', 1, 1));
  const result = solve(circuit);
  assert.equal(result.wireCurrents.get(circuit.wires.at(-1).id), null);
  near(result.nodeVolts.get('G2:g'), 0);
  near(result.parts.get('R1').current, .012);
});

test('versioned persistence and round trips validate before loading', () => {
  const circuit = templateCircuit('parallel');
  assert.deepEqual(importCircuit(exportCircuit(circuit)), circuit);
  assert.throws(() => importCircuit('{'), /json/);
  const invalid = [
    ['schema', c => c.version = 10], ['terminal', c => c.wires[0].a = 'missing:a'],
    ['component', c => c.components[0].type = 'unknown-part'], ['duplicate', c => c.components.push(c.components[0])],
    ['resistance', c => c.components.find(i => i.type === 'resistor').ohms = 0],
    ['resistance', c => c.components.find(i => i.type === 'resistor').ohms = 1e7 + 1]
  ];
  for (const [message, mutate] of invalid) {
    const item = copy(circuit); mutate(item);
    assert.throws(() => validateCircuit(item), { message });
  }
  const values = new Map();
  const storage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) };
  saveCircuit(storage, circuit);
  circuit.name = 'Renamed';
  saveCircuit(storage, circuit);
  assert.deepEqual(readSaved(storage), [circuit]);
  deleteSaved(storage, circuit.id);
  assert.deepEqual(readSaved(storage), []);
});

test('solver handles more than 50 components and the full resistance range', t => {
  const circuit = emptyCircuit('Long ladder');
  const source = part(circuit, 'battery', 0, 0); circuit.components.push(source);
  const ground = part(circuit, 'ground', 0, 0); circuit.components.push(ground);
  wire(circuit, 'B1:n', 'G1:g');
  let last = 'B1:p';
  let resistance = 0;
  for (let i = 0; i < 60; i++) {
    const r = part(circuit, 'resistor', 0, 0);
    r.ohms = i % 2 ? 1e7 : 1;
    resistance += r.ohms;
    circuit.components.push(r);
    wire(circuit, last, `${r.id}:a`);
    last = `${r.id}:b`;
  }
  wire(circuit, last, 'G1:g');
  const time = performance.now();
  const result = solve(circuit);
  t.diagnostic(`62 components in ${(performance.now() - time).toFixed(2)} ms (Node)`);
  const expectedCurrent = 12 / resistance;
  near(result.parts.get('R2').voltage, expectedCurrent * 1e7);
  near(result.parts.get('R1').current * 1e9, expectedCurrent * 1e9);
  assert.deepEqual(result.warnings, []);
});

test('the linear solver returns an explicit failure on a singular matrix', () => {
  const dependent = [[1, 1, 2], [2, 2, 4]].map(row => new Float64Array(row));
  assert.equal(solveLinearSystem(dependent), null);
});
