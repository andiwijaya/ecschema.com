import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyCircuit, exportCircuit, importCircuit, part, readSaved, saveCircuit, validateCircuit, wire } from '../lab-assets/model.mjs';
import { solve } from '../lab-assets/solver.mjs';
import { templateCircuit } from '../lab-assets/templates.mjs';
import { stepMilliseconds, TransientRun } from '../lab-assets/transient.mjs';

const near = (actual, target, delta = .001) => assert.ok(Number.isFinite(actual) && Math.abs(actual - target) < delta, `${actual} ≉ ${target}`);
const cap = result => result.parts.get('C1');
const changeover = (circuit, position) => { circuit.components.find(item => item.id === 'T1').position = position; };
const make = (slug = 'rc-charge-discharge') => {
  const circuit = templateCircuit(slug, 'id'), run = new TransientRun();
  const initial = run.synchronize(circuit);
  return { circuit, run, initial };
};

function to(run, circuit, time) {
  let result;
  while (run.elapsed < time) {
    const next = run.advance(circuit, Math.min(stepMilliseconds, time - run.elapsed));
    assert.ok(next.advanced, JSON.stringify(next.result.warnings));
    result = next.result;
  }
  return result;
}

test('reference RC charge and discharge match the analytic solution and remain continuous at the switch', () => {
  const { circuit, run, initial } = make();
  assert.deepEqual(cap(initial), { voltage: 0, current: .012, power: 0 });
  near(cap(to(run, circuit, 1000)).voltage, 12 * (1 - Math.exp(-1)));
  const before = to(run, circuit, 5000);
  near(cap(before).voltage, 11.91914);
  near(cap(before).current, .000080855, .0000001);
  changeover(circuit, 'discharge');
  const after = run.synchronize(circuit, 'T1 · Kosongkan');
  assert.equal(cap(after).voltage, cap(before).voltage);
  assert.equal(after.meter.value, before.meter.value);
  near(cap(after).current, -.01191914, .0000001);
  assert.equal(run.elapsed, 5000);
  assert.deepEqual(run.samples.slice(-2).map(point => point.time), [5000, 5000]);
  assert.equal(run.samples.at(-1).marker, 'T1 · Kosongkan');
  near(cap(to(run, circuit, 6000)).voltage, 4.3848);
  near(cap(to(run, circuit, 10000)).voltage, .08031);
});

test('an early transfer and open discharge path preserve stored voltage until the path is restored', () => {
  const { circuit, run } = make();
  const before = cap(to(run, circuit, 1000)).voltage;
  const removed = circuit.wires.find(w => w.a === 'T1:b');
  circuit.wires = circuit.wires.filter(w => w.id !== removed.id);
  changeover(circuit, 'discharge');
  assert.equal(cap(run.synchronize(circuit)).voltage, before);
  const isolated = to(run, circuit, 6500);
  near(cap(isolated).voltage, before, 1e-10);
  near(cap(isolated).current, 0, 1e-12);
  circuit.wires.push(removed);
  near(cap(run.synchronize(circuit)).current, -before / 1000, 1e-10);
  near(cap(to(run, circuit, 7500)).voltage, 2.7905);
});

test('doubling capacitance doubles the charge and discharge time constants', () => {
  const one = make(), two = make();
  two.circuit.components.find(item => item.id === 'C1').microfarads = 2000;
  const fast = cap(to(one.run, one.circuit, 1000)).voltage;
  const slow = cap(to(two.run, two.circuit, 2000)).voltage;
  near(fast, slow);
  changeover(one.circuit, 'discharge'); changeover(two.circuit, 'discharge');
  near(cap(to(one.run, one.circuit, 2000)).voltage, cap(to(two.run, two.circuit, 4000)).voltage);
});

test('DMM reverses voltage polarity, measures in series and flags passive tests around a capacitor', () => {
  const { circuit, run } = make();
  const positives = to(run, circuit, 1000);
  const voltage = cap(positives).voltage;
  assert.equal(positives.meter.value, voltage);
  circuit.meter.red = 'C1:b'; circuit.meter.black = 'C1:a';
  near(run.synchronize(circuit).meter.value, -voltage, 1e-12);
  circuit.meter.mode = 'resistance';
  assert.deepEqual(run.synchronize(circuit).meter, { status: 'charged', value: null });
  assert.equal(solve(circuit).meter.status, 'powered');
  circuit.wires = circuit.wires.filter(w => !w.a.startsWith('B1:'));
  assert.equal(solve(circuit).meter.status, 'reactive');
  const pair = circuit.wires.find(w => w.a === 'R1:b');
  circuit.wires = circuit.wires.filter(w => w.id !== pair.id);
  changeover(circuit, 'discharge');
  circuit.meter = { mode: 'current', port: 'amp', red: pair.a, black: pair.b };
  const result = run.synchronize(circuit);
  near(result.meter.value, cap(result).current, 1e-12);
  [circuit.meter.red, circuit.meter.black] = [circuit.meter.black, circuit.meter.red];
  const reversed = run.synchronize(circuit);
  near(reversed.meter.value, -cap(reversed).current, 1e-12);
});

test('charged capacitor conflicts preserve valid history and allow continuing after the connection is removed', () => {
  const { circuit, run } = make();
  const before = to(run, circuit, 1000);
  const retained = run.samples.at(-1);
  wire(circuit, 'C1:a', 'C1:b');
  const invalid = run.synchronize(circuit);
  assert.equal(invalid.meter.status, 'capacitor-conflict');
  assert.deepEqual(cap(invalid), { voltage: null, current: null, power: null });
  assert.ok(invalid.warnings.some(item => item.code === 'capacitor-conflict' && item.id === 'C1'));
  assert.equal(run.advance(circuit, 100).advanced, false);
  assert.equal(run.elapsed, 1000);
  assert.equal(run.samples.at(-1), retained);
  circuit.wires.pop();
  assert.equal(cap(run.synchronize(circuit)).voltage, cap(before).voltage);
  assert.ok(cap(to(run, circuit, 1100)).voltage > cap(before).voltage);
  const fresh = make();
  wire(fresh.circuit, 'B1:p', 'C1:a');
  assert.equal(fresh.run.synchronize(fresh.circuit).meter.status, 'capacitor-conflict');
});

test('the floating capacitor retains differential voltage and parallel capacitors share current during a time step', () => {
  const { circuit, run } = make();
  const second = part(circuit, 'capacitor', 600, 180);
  circuit.components.push(second);
  wire(circuit, 'C1:a', 'C2:a'); wire(circuit, 'C1:b', 'C2:b');
  run.synchronize(circuit);
  const stepped = to(run, circuit, 2000);
  near(cap(stepped).voltage, 7.5855);
  assert.equal(cap(stepped).voltage, stepped.parts.get('C2').voltage);
  assert.equal(cap(stepped).current, stepped.parts.get('C2').current);
  circuit.wires = [];
  const isolated = run.synchronize(circuit);
  assert.equal(isolated.nodeVolts.get('C1:a'), null);
  near(isolated.meter.value, 7.5855);
  assert.equal(cap(isolated).current, 0);
});

test('LED current fades while the capacitor discharges and its voltage stays measurable after the LED turns off', () => {
  const { circuit, run } = make('led-capacitor-fade');
  const before = to(run, circuit, 5000);
  const led = result => result.parts.get('LED1');
  assert.equal(led(before).region, 'forward');
  changeover(circuit, 'discharge');
  const disconnected = run.synchronize(circuit);
  assert.equal(cap(disconnected).voltage, cap(before).voltage);
  near(led(disconnected).current, led(before).current, 1e-10);
  const dimmed = to(run, circuit, 6000);
  assert.equal(led(dimmed).region, 'forward');
  assert.ok(led(dimmed).current < led(disconnected).current / 2);
  const off = to(run, circuit, 10000);
  assert.equal(led(off).region, 'blocked');
  assert.ok(off.meter.value > 0 && off.meter.value < 1);
});

test('JSON preserves capacitance, switch position and probes and opens with zero stored voltage', () => {
  const { circuit, run } = make();
  circuit.components.find(item => item.id === 'C1').microfarads = 2000;
  to(run, circuit, 1000);
  changeover(circuit, 'discharge');
  const loaded = importCircuit(exportCircuit(circuit));
  assert.equal(loaded.version, 10);
  assert.deepEqual(loaded, circuit);
  assert.equal(cap(new TransientRun().synchronize(loaded)).voltage, 0);
  for (const microfarads of [0, -1000, Infinity, 100001]) {
    const invalid = structuredClone(loaded);
    invalid.components.find(item => item.id === 'C1').microfarads = microfarads;
    assert.throws(() => validateCircuit(invalid), /capacitance/);
  }
  const v4 = emptyCircuit('Prior V4 save');
  v4.version = 3;
  const mem = new Map([['ecschema.circuits.v3', JSON.stringify([v4])]]);
  const storage = { getItem: key => mem.get(key), setItem: (key, value) => mem.set(key, value) };
  assert.equal(readSaved(storage)[0].id, v4.id);
  saveCircuit(storage, loaded);
  assert.deepEqual(readSaved(storage).map(item => item.id), [loaded.id, v4.id]);
});
