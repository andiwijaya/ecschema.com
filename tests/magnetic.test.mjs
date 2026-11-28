import assert from 'node:assert/strict';
import test from 'node:test';
import { emptyCircuit, emptyMeter, erase, exportCircuit, importCircuit, part, readSaved, saveCircuit, wire } from '../lab-assets/model.mjs';
import { layout } from '../lab-assets/schematic.mjs';
import { scopeWindow } from '../lab-assets/scope.mjs';
import { solve } from '../lab-assets/solver.mjs';
import { templateCircuit } from '../lab-assets/templates.mjs';
import { TransientRun } from '../lab-assets/transient.mjs';

const near = (actual, expected, tolerance = 1e-8) =>
  assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance, `${actual} ≉ ${expected}`);

function add(circuit, type, settings = {}) {
  const item = Object.assign(part(circuit, type, 100, 100), settings);
  circuit.components.push(item);
  return item;
}

function advance(circuit, run, target, increment = 100) {
  let result;
  while (run.elapsed < target) {
    const step = run.advance(circuit, Math.min(increment, target - run.elapsed));
    assert.ok(step.advanced, JSON.stringify(step.result.warnings));
    result = step.result;
  }
  return result;
}

function startRelay() {
  const circuit = templateCircuit('relay-driver');
  const run = new TransientRun();
  const gate = circuit.components.find(item => item.id === 'S1');
  const initial = run.synchronize(circuit);
  return { circuit, run, gate, initial };
}

const coil = result => result.parts.get('K1');

test('RL step shows analytic current rise, KVL, scope samples and reversed sign', () => {
  const circuit = templateCircuit('rl-step-response');
  const run = new TransientRun();
  near(run.synchronize(circuit).parts.get('L1').current, 0);
  for (const ms of [100, 300, 1000]) {
    const result = advance(circuit, run, ms);
    const l = result.parts.get('L1'), r = result.parts.get('R1');
    near(l.current, .12 * (1 - Math.exp(-ms / 100)), .00005);
    near(l.current, r.current);
    near(l.voltage + r.voltage, 12);
    near(run.scopeSamples.at(-1).ch1, r.voltage);
  }
  for (const item of circuit.wires) {
    const reverse = key => key === 'L1:a' ? 'L1:b' : key === 'L1:b' ? 'L1:a' : key;
    item.a = reverse(item.a); item.b = reverse(item.b);
  }
  const reversed = new TransientRun();
  reversed.synchronize(circuit);
  near(advance(circuit, reversed, 100).parts.get('L1').current, -.07585, .00005);
});

test('capacitor voltage and inductor current share the integration between positions in an LC loop', () => {
  const circuit = emptyCircuit('LC');
  add(circuit, 'ground'); add(circuit, 'inductor'); add(circuit, 'capacitor');
  wire(circuit, 'L1:a', 'C1:a'); wire(circuit, 'L1:b', 'C1:b'); wire(circuit, 'C1:b', 'G1:g');
  const run = new TransientRun();
  run.synchronize(circuit, null, { voltages: new Map([['C1', 12]]) });
  const quarter = Math.PI / 2 * Math.sqrt(.001) * 1000;
  const result = advance(circuit, run, quarter);
  near(result.parts.get('L1').current, 12 * Math.sqrt(.001), .001);
  near(result.parts.get('C1').voltage, 0, .03);
  near(result.parts.get('L1').current, -result.parts.get('C1').current);
});

test('MOSFET LED circuit switches fully with VGS, and a floating gate remains undefined', () => {
  const circuit = templateCircuit('mosfet-led-switch');
  const gate = circuit.components.find(item => item.id === 'S1');
  const off = solve(circuit);
  assert.equal(off.parts.get('M1').region, 'cutoff');
  assert.equal(off.meter.value, 0);
  assert.equal(off.parts.get('LED1').current, 0);
  gate.closed = true;
  const on = solve(circuit);
  near(on.meter.value, 12);
  near(on.parts.get('M1').gateCurrent, 0);
  near(on.parts.get('LED1').current, 10 / 1000.15);
  near(on.parts.get('M1').voltage, on.parts.get('LED1').current * .1);
  circuit.wires = circuit.wires.filter(w => ![w.a, w.b].includes('M1:g'));
  const floating = solve(circuit);
  assert.equal(floating.parts.get('M1').gateVoltage, null);
  assert.ok(floating.warnings.some(item => item.code === 'gate-floating' && item.id === 'M1'));
});

test('MOSFET drive uses voltage relative to Source and includes its body diode in both directions', () => {
  const circuit = emptyCircuit('VGS and body diode');
  add(circuit, 'ground'); add(circuit, 'battery'); add(circuit, 'mosfet'); add(circuit, 'resistor');
  const source = add(circuit, 'generator');
  const gate = add(circuit, 'generator');
  source.signal.offset = 4; gate.signal.offset = 6.99;
  for (const id of ['B1:n', 'FG1:n', 'FG2:n']) wire(circuit, id, 'G1:g');
  wire(circuit, 'M1:s', 'FG1:p'); wire(circuit, 'M1:g', 'FG2:p');
  wire(circuit, 'B1:p', 'R1:a'); wire(circuit, 'R1:b', 'M1:d');
  assert.equal(solve(circuit).parts.get('M1').region, 'cutoff');
  gate.signal.offset = 7;
  const on = solve(circuit).parts.get('M1');
  near(on.gateVoltage, 3);
  near(on.current, 8 / 1000.1);
  gate.signal.offset = 4;
  wire(circuit, 'M1:d', 'G1:g');
  assert.ok(solve(circuit).warnings.some(item => item.id === 'M1' && item.code === 'overcurrent'));
  const passive = emptyCircuit('Body diode');
  add(passive, 'mosfet');
  passive.meter = { mode: 'diode', port: 'v-ohm', red: 'M1:s', black: 'M1:d' };
  near(solve(passive).meter.value, .70005, .0001);
  [passive.meter.red, passive.meter.black] = [passive.meter.black, passive.meter.red];
  assert.equal(solve(passive).meter.status, 'open');
});

test('relay thresholds and flyback verify coil continuity, scope trigger and the isolated load', () => {
  const { circuit, run, gate, initial } = startRelay();
  assert.deepEqual([coil(initial).current, coil(initial).position, initial.parts.get('LED1').current], [0, 'nc', 0]);
  near(initial.voltageBetween('K1:com', 'K1:nc'), 0);
  gate.closed = true;
  run.synchronize(circuit);
  const prePickup = advance(circuit, run, 50);
  near(coil(prePickup).current, .045106, .0001);
  assert.equal(coil(prePickup).position, 'nc');
  const on = advance(circuit, run, 400);
  near(run.relayEvents[0].time, .076398, .002);
  assert.equal(coil(on).position, 'no');
  near(on.voltageBetween('K1:com', 'K1:no'), 0);
  near(coil(on).contactCurrent, .01, .00001);
  near(coil(on).current, .0990977, .001);
  near(on.parts.get('M1').voltage, coil(on).current * .1);
  assert.equal(on.voltageBetween('K1:com', 'G1:g'), null);
  near(on.voltageBetween('B2:p', 'B2:n'), 12);
  gate.closed = false;
  const edge = run.synchronize(circuit);
  near(coil(edge).current, coil(on).current);
  near(edge.parts.get('D1').current, coil(edge).current);
  near(edge.parts.get('M1').voltage, 12.705, .001);
  const scopeEdge = run.scopeSamples.filter(sample => Math.abs(sample.time - .4) < 1e-10).slice(-2);
  assert.deepEqual(scopeEdge.map(sample => sample.ch1), [12, 0]);
  assert.equal(coil(advance(circuit, run, 500)).position, 'no');
  const off = advance(circuit, run, 600);
  near(run.relayEvents[1].time - .4, .102021, .002);
  assert.equal(coil(off).position, 'nc');
  assert.equal(off.parts.get('LED1').current, 0);
  advance(circuit, run, 810, 17);
  near(scopeWindow(run.scopeSamples, circuit.scope).trigger, .4);
});

test('reversed coil and alternate stepping preserve relay hysteresis and switching times', () => {
  const { circuit, gate } = startRelay();
  const inverse = key => key === 'K1:a' ? 'K1:b' : key === 'K1:b' ? 'K1:a' : key;
  for (const item of circuit.wires) { item.a = inverse(item.a); item.b = inverse(item.b); }
  const run = new TransientRun();
  gate.closed = true;
  run.synchronize(circuit);
  const on = advance(circuit, run, 400, 17);
  near(coil(on).current, -.0990977, .001);
  assert.equal(coil(on).position, 'no');
  near(run.relayEvents[0].time, .076398, .002);
  gate.closed = false;
  run.synchronize(circuit);
  const off = advance(circuit, run, 600, 17);
  assert.equal(coil(off).position, 'nc');
  near(run.relayEvents[1].time, .502021, .002);
});

test('opening an energized coil path reports the branch and preserves time and stored current for recovery', () => {
  const { circuit, run, gate } = startRelay();
  gate.closed = true;
  run.synchronize(circuit);
  const prior = advance(circuit, run, 400);
  const drawn = run.scopeSamples.at(-1);
  const wires = circuit.wires;
  circuit.wires = wires.filter(w => ![w.a, w.b].includes('D1:a'));
  gate.closed = false;
  const broken = run.synchronize(circuit);
  assert.ok(broken.warnings.some(item => item.id === 'K1' && item.code === 'inductor-open'));
  assert.equal(run.advance(circuit, 100).advanced, false);
  assert.equal(run.elapsed, 400);
  assert.equal(run.currents.get('K1'), coil(prior).current);
  assert.notEqual(drawn, undefined);
  circuit.wires = wires;
  near(coil(run.synchronize(circuit)).current, coil(prior).current);
  assert.equal(coil(advance(circuit, run, 600)).position, 'nc');
  wire(circuit, 'B1:p', 'B1:n');
  assert.ok(run.synchronize(circuit).warnings.some(item => item.code === 'short'));
});

test('v6 relay settings persist, validate and reopen fresh while version 5 scope data migrates', () => {
  const { circuit, gate, run } = startRelay();
  gate.closed = true;
  run.synchronize(circuit);
  advance(circuit, run, 100);
  const loaded = importCircuit(exportCircuit(circuit));
  assert.equal(loaded.version, 6);
  assert.deepEqual(loaded, circuit);
  assert.equal(coil(new TransientRun().synchronize(loaded)).position, 'nc');
  const previous = { ...templateCircuit('rc-low-pass'), version: 5 };
  const stored = new Map([['ecschema.circuits.v5', JSON.stringify([previous])]]);
  const storage = { getItem: key => stored.get(key), setItem: (key, value) => stored.set(key, value) };
  saveCircuit(storage, circuit);
  const [fresh, migrated] = readSaved(storage);
  assert.deepEqual(fresh, circuit);
  assert.deepEqual(migrated.scope, previous.scope);
  const relay = loaded.components.find(item => item.id === 'K1');
  const old = layout(loaded).get('K1:com');
  relay.rotation = 90;
  assert.notEqual(layout(loaded).get('K1:com').x, old.x);
  relay.dropout = relay.pickup;
  assert.throws(() => importCircuit(JSON.stringify(loaded)), /coil/);
  erase(loaded, 'component', 'K1');
  assert.ok(loaded.wires.every(w => [w.a, w.b].every(key => !key.startsWith('K1:'))));
});

test('the driver keeps the relay ends clear of adjacent pin targets', () => {
  const points = layout(templateCircuit('relay-driver'));
  for (const [key, terminal] of points) {
    if (!key.startsWith('K1:')) continue;
    for (const [other, point] of points) if (other !== key) {
      assert.ok(Math.hypot(point.x - terminal.x, point.y - terminal.y) >= 38, `${key} too close to ${other}`);
    }
  }
});
