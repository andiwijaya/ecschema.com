import assert from 'node:assert/strict';
import test from 'node:test';
import { copy, exportCircuit, importCircuit, meterPort, part, readSaved, saveCircuit, wire } from '../lab-assets/model.mjs';
import { assessDiagnosis, captureEvidence, missionCircuit, missionDefect, missionReview, missions, newMission, openMission, replaceComponent, saveMission, verifyRepair } from '../lab-assets/missions.mjs';
import { solve } from '../lab-assets/solver.mjs';
import { templateCircuit } from '../lab-assets/templates.mjs';

const close = (actual, expected, tolerance) => assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance, `${actual} vs ${expected}`);
const reading = (circuit, mode, red, black, port = meterPort(mode)) => {
  circuit.meter = { mode, port, red, black };
  return solve(circuit).meter;
};

for (const [slug, id, drop, current] of [['diode-bias', 'D1', .7, .0113], ['led-current', 'LED1', 2, .01]]) {
  test(`${slug} solves forward and reverse bias and measured series current`, () => {
    const circuit = templateCircuit(slug);
    const value = solve(circuit).parts.get(id);
    assert.equal(value.region, 'forward');
    close(value.voltage, drop, .05);
    close(value.current, current, .0002);
    assert.equal(value.power, value.current * value.voltage);
    close(reading(circuit, 'voltage', `${id}:k`, `${id}:a`).value, -drop, .05);
    circuit.wires = circuit.wires.filter(w => !(w.a === '@top-left' && w.b === 'R1:a'));
    close(reading(circuit, 'current', '@top-left', 'R1:a').value, current, .0002);
    close(reading(circuit, 'current', 'R1:a', '@top-left').value, -current, .0002);
    circuit.components.find(c => c.id === 'R1').ohms = 2000;
    close(solve(circuit).meter.value, -current / 2, .0002);
    const reverse = key => key === `${id}:a` ? `${id}:k` : key === `${id}:k` ? `${id}:a` : key;
    circuit.wires = circuit.wires.map(w => ({ ...w, a: reverse(w.a), b: reverse(w.b) }));
    const blocked = solve(circuit);
    assert.equal(blocked.parts.get(id).region, 'blocked');
    close(blocked.meter.value, 0, 1e-9);
  });
}

for (const [slug, polarity] of [['npn-switch', 1], ['pnp-switch', -1]]) {
  test(`${slug} preserves cut-off, active, saturation, polarity, current balance and power balance`, () => {
    const circuit = templateCircuit(slug);
    const saturated = solve(circuit);
    const q = saturated.parts.get('Q1');
    assert.deepEqual(saturated.warnings, []);
    assert.equal(q.region, 'saturation');
    close(q.voltage, polarity * .2, .05);
    close(q.current, polarity * .0118, .0002);
    close(q.current + q.baseCurrent + q.emitterCurrent, 0, 1e-10);
    close([...saturated.parts.values()].reduce((sum, part) => sum + part.power, 0), 0, 1e-9);
    close(reading(circuit, 'voltage', 'Q1:b', 'Q1:e').value, polarity * .7, .05);
    const loadWire = circuit.wires.find(w => [w.a, w.b].includes('R1:a'));
    circuit.wires = circuit.wires.filter(w => w.id !== loadWire.id);
    close(Math.abs(reading(circuit, 'current', loadWire.a, loadWire.b).value), .0118, .0002);
    circuit.meter = null;
    circuit.wires.push(loadWire);
    circuit.components.find(c => c.id === 'R2').ohms = 1e6;
    const active = solve(circuit).parts.get('Q1');
    assert.equal(active.region, 'active');
    close(active.current / active.baseCurrent, 100, .01);
    circuit.components.find(c => c.id === 'S1').closed = false;
    const cutoff = solve(circuit).parts.get('Q1');
    assert.equal(cutoff.region, 'cutoff');
    close(cutoff.current, 0, 1e-9);
    circuit.wires = circuit.wires.filter(w => w.a !== 'Q1:b' && w.b !== 'Q1:b');
    close(solve(circuit).parts.get('Q1').current, 0, 2e-9);
  });
}

test('diode test handles supply, wrong port, missing leads, open, short and alternate paths', () => {
  const circuit = templateCircuit('led-current');
  assert.equal(reading(circuit, 'diode', 'LED1:a', 'LED1:k').status, 'powered');
  assert.equal(reading(circuit, 'diode', 'LED1:a', null).status, 'missing-probes');
  assert.equal(reading(circuit, 'diode', 'LED1:a', 'LED1:k', 'amp').status, 'wrong-port');
  circuit.wires = [];
  close(reading(circuit, 'diode', 'LED1:a', 'LED1:k').value, 2, .05);
  assert.equal(reading(circuit, 'diode', 'LED1:k', 'LED1:a').status, 'open');
  assert.equal(solve(circuit, { component: 'LED1', kind: 'led-open' }).meter.status, 'open');
  assert.equal(reading(circuit, 'resistance', 'LED1:a', 'LED1:k').status, 'nonlinear');
  wire(circuit, 'LED1:a', 'R1:a'); wire(circuit, 'LED1:k', 'R1:b');
  close(reading(circuit, 'diode', 'LED1:a', 'LED1:k').value, 1, .005);
  close(reading(circuit, 'diode', 'LED1:k', 'LED1:a').value, 1, .005);
  wire(circuit, 'LED1:a', 'LED1:k');
  assert.deepEqual(solve(circuit).meter, { status: 'ok', value: 0 });
});

test('a transistor can switch an LED with an independent current-limiting resistor', () => {
  const circuit = templateCircuit('npn-switch');
  const led = part(circuit, 'led', 540, 105);
  circuit.components.push(led);
  circuit.wires = circuit.wires.filter(w => w.a !== 'R1:b' || w.b !== '@right-top');
  wire(circuit, 'R1:b', 'LED1:a');
  wire(circuit, 'LED1:k', '@right-top');
  const on = solve(circuit);
  assert.equal(on.parts.get(led.id).region, 'forward');
  assert.equal(on.parts.get('Q1').region, 'saturation');
  close(on.parts.get(led.id).current, .0098, .0002);
  circuit.components.find(c => c.id === 'S1').closed = false;
  assert.equal(solve(circuit).parts.get(led.id).region, 'blocked');
});

test('circuit warnings invalidate overcurrent and shorted readings and keep floating voltage relative', () => {
  const circuit = templateCircuit('led-current');
  wire(circuit, 'B1:p', 'LED1:a');
  circuit.meter = { mode: 'voltage', port: 'v-ohm', red: 'LED1:a', black: 'LED1:k' };
  const overloaded = solve(circuit);
  assert.ok(overloaded.warnings.some(w => w.code === 'overcurrent' && w.id === 'LED1'));
  assert.deepEqual(overloaded.parts.get('LED1'), { voltage: null, current: null, power: null });
  assert.equal(overloaded.meter.status, 'overcurrent');
  wire(circuit, 'B1:p', 'B1:n');
  assert.equal(solve(circuit).meter.status, 'short');
  const floating = templateCircuit('npn-switch');
  floating.wires = floating.wires.filter(w => w.a !== 'G1:g' && w.b !== 'G1:g');
  assert.equal(solve(floating).nodeVolts.get('Q1:c'), null);
  close(reading(floating, 'voltage', 'Q1:c', 'Q1:e').value, .2, .05);
});

test('new device terminals and diode mode survive JSON round trips and migration of a saved schema 2 circuit', () => {
  const circuit = templateCircuit('pnp-switch');
  const device = circuit.components.find(c => c.id === 'Q1');
  device.rotation = 270;
  circuit.meter = { mode: 'diode', port: 'v-ohm', red: 'Q1:e', black: 'Q1:b' };
  assert.deepEqual(importCircuit(exportCircuit(circuit)), circuit);
  for (const pin of ['b', 'c', 'e']) assert.ok(circuit.wires.some(w => w.a === `Q1:${pin}` || w.b === `Q1:${pin}`));
  const previous = templateCircuit('ohms-law');
  previous.version = 2;
  previous.meter = { mode: 'voltage', port: 'v-ohm', red: 'B1:p', black: 'B1:n' };
  const previousData = JSON.stringify([previous]);
  const items = new Map([['ecschema.circuits.v2', previousData]]);
  const storage = { getItem: key => items.get(key), setItem: (key, value) => items.set(key, value) };
  assert.deepEqual(readSaved(storage)[0].meter, previous.meter);
  saveCircuit(storage, circuit);
  assert.deepEqual(readSaved(storage).map(item => item.id), [circuit.id, previous.id]);
  assert.equal(items.get('ecschema.circuits.v2'), previousData);
});

for (const [variant, kind, polarity, action] of [[0, 'led-reversed', -12, 'reorient'], [1, 'led-open', 12, 'replace']]) {
  test(`LED mission ${kind} requires signed polarity and two isolated readings`, () => {
    const definition = missions.find(item => item.id === 'led');
    const session = newMission(definition, variant);
    const circuit = () => missionCircuit(session, 'en');
    const record = (mode, red, black) => {
      session.meter = { mode, port: 'v-ohm', red, black };
      const result = solve(circuit(), missionDefect(session)).meter;
      const index = captureEvidence(session, result);
      return index === null ? null : session.evidence[index];
    };
    const diagnose = (evidence, guess = kind) => assessDiagnosis(session, { component: 'LED1', kind: guess, evidence: evidence.map(item => item.id) });
    assert.equal(solve(circuit(), missionDefect(session)).parts.get('LED1').region, 'blocked');
    const powered = record('voltage', 'LED1:a', 'LED1:k');
    close(powered.value, polarity, .05);
    assert.equal(record('diode', 'LED1:a', 'LED1:k'), null);
    session.power = false;
    const nonIsolated = record('diode', 'LED1:a', 'LED1:k');
    session.isolated = true;
    const forward = record('diode', 'LED1:a', 'LED1:k');
    const reverse = record('diode', 'LED1:k', 'LED1:a');
    assert.equal(forward.status, variant === 0 ? 'ok' : 'open');
    assert.equal(reverse.status, 'open');
    assert.equal(diagnose([powered, reverse]), 'moreEvidence');
    assert.equal(diagnose([powered, nonIsolated, reverse]), 'moreEvidence');
    assert.equal(diagnose([powered, forward, reverse], variant === 0 ? 'led-open' : 'led-reversed'), 'wrongDiagnosis');
    assert.equal(diagnose([powered, forward, reverse]), 'diagnosed');
    const store = new Map();
    const storage = { getItem: key => store.get(key), setItem: (key, value) => store.set(key, value) };
    saveMission(storage, session);
    assert.deepEqual(openMission(storage, definition).session, session);
    assert.equal(replaceComponent(session, 'LED1', action === 'replace' ? 'reorient' : 'replace'), 'wrongRepair');
    assert.equal(replaceComponent(session, 'LED1', action), action === 'replace' ? 'replaced' : 'reoriented');
    assert.equal(verifyRepair(session, circuit()), 'restoreSetup');
    session.isolated = false;
    session.power = true;
    const bypass = copy(circuit());
    wire(bypass, 'LED1:a', 'LED1:k');
    assert.equal(verifyRepair(session, bypass), 'restoreSetup');
    assert.equal(verifyRepair(session, circuit()), 'complete');
    const review = missionReview(session, 'id');
    close(review.before.ledVoltage, polarity, .05);
    close(review.after.ledVoltage, 2, .05);
    close(review.after.ledCurrent, .01, .0002);
  });
}
