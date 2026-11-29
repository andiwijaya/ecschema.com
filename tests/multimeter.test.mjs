import assert from 'node:assert/strict';
import test from 'node:test';
import { emptyCircuit, erase, exportCircuit, importCircuit, meterPort, part, readSaved, saveCircuit, deleteSaved, validateCircuit, wire } from '../lab-assets/model.mjs';
import { solve } from '../lab-assets/solver.mjs';
import { templateCircuit } from '../lab-assets/templates.mjs';
import { meterLessonCircuit, meterLessons } from '../lab-assets/meter-lessons.mjs';
import { ContinuityBuzzer } from '../lab-assets/meter-audio.mjs';

const meter = (circuit, mode, red, black, port = meterPort(mode)) => {
  circuit.meter = { mode, port, red, black };
  return circuit;
};
const held = (status, value = null) => ({ status, value });
function near(value, expected) {
  assert.ok(Number.isFinite(value), `Expected a finite value, received ${value}`);
  assert.ok(Math.abs(value - expected) <= Math.max(Math.abs(expected) * 1e-6, 1e-9), `${value} vs ${expected}`);
}
function expectReading(circuit, expected, status = 'ok') {
  const result = solve(circuit).meter;
  assert.equal(result.status, status);
  near(result.value, expected);
}
function addPart(circuit, type, ohms) {
  const item = part(circuit, type, 120, 100);
  if (ohms !== undefined) item.ohms = ohms;
  circuit.components.push(item);
  return item;
}
function breakFeed(circuit) {
  const feed = circuit.wires.find(wire => wire.a === 'B1:p' && wire.b === '@top-left');
  erase(circuit, 'wire', feed.id);
}

const v1StorageKey = 'ecschema.circuits.v1';
const currentStorageKey = 'ecschema.circuits.v10';
function legacyFixture() {
  const { meter: ignored, ...fixture } = templateCircuit('voltage-divider');
  return { ...fixture, version: 1 };
}

test('meter reads signed DC voltage without changing the circuit solution', () => {
  const circuit = templateCircuit('ohms-law');
  const baseline = solve(circuit);
  const reading = solve(meter(circuit, 'voltage', 'B1:p', 'B1:n'));
  assert.deepEqual(reading.meter, held('ok', 12));
  for (const key of ['parts', 'nodeVolts', 'wireCurrents', 'warnings', 'probe']) assert.deepEqual(reading[key], baseline[key]);
  expectReading(meter(circuit, 'voltage', 'B1:n', 'B1:p'), -12);
  expectReading(meter(circuit, 'voltage', 'B1:n', 'B1:n'), 0);
});

test('voltage divider is measurable without absolute ground inside one island', () => {
  const circuit = templateCircuit('voltage-divider');
  expectReading(meter(circuit, 'voltage', '@midpoint', 'G1:g'), 6);
  erase(circuit, 'component', 'G1');
  expectReading(meter(circuit, 'voltage', '@midpoint', 'B1:n'), 6);
  addPart(circuit, 'resistor', 1000);
  assert.deepEqual(solve(meter(circuit, 'voltage', '@midpoint', 'R3:a')).meter, held('indeterminate'));
});

test('an ammeter completes a broken series path, shows polarity and supports zero current', () => {
  const circuit = templateCircuit('switch');
  breakFeed(circuit);
  near(solve(circuit).parts.get('R1').current, 0);
  const active = solve(meter(circuit, 'current', 'B1:p', '@top-left'));
  near(active.meter.value, .012);
  near(active.parts.get('R1').current, active.meter.value);
  near(active.parts.get('B1').current, -active.meter.value);
  expectReading(meter(circuit, 'current', '@top-left', 'B1:p'), -.012);
  circuit.components.find(item => item.type === 'switch').closed = false;
  assert.deepEqual(solve(circuit).meter, held('ok', 0));
});

test('wrong port, an incomplete connection and a mode change remove the ammeter branch', () => {
  const circuit = templateCircuit('ohms-law'); breakFeed(circuit);
  expectReading(meter(circuit, 'current', 'B1:p', '@top-left'), .012);
  for (const [mode, red, black, port, status] of [
    ['current', 'B1:p', '@top-left', 'v-ohm', 'wrong-port'],
    ['current', 'B1:p', null, 'amp', 'missing-probes'],
    ['voltage', 'B1:p', '@top-left', 'v-ohm', 'ok']
  ]) {
    const result = solve(meter(circuit, mode, red, black, port));
    assert.equal(result.meter.status, status);
    near(result.parts.get('R1').current, 0);
  }
});

test('shorts and conflicting ideal batteries cannot produce an ammeter value', () => {
  const circuit = templateCircuit('ohms-law');
  const short = solve(meter(circuit, 'current', 'B1:p', 'B1:n'));
  assert.deepEqual(short.meter, held('short'));
  assert.ok(short.warnings.some(warning => warning.code === 'short' && warning.id === 'B1'));
  addPart(circuit, 'battery');
  wire(circuit, 'B1:n', 'B2:p');
  const conflict = solve(meter(circuit, 'current', 'B1:p', 'B2:n'));
  assert.deepEqual(conflict.meter, held('conflict'));
});

test('ideal parallel paths are indeterminate, while total current from redundant sources can be measured', () => {
  const circuit = templateCircuit('ohms-law');
  assert.deepEqual(solve(meter(circuit, 'current', 'B1:p', '@top-left')).meter, held('indeterminate'));
  assert.deepEqual(solve(meter(circuit, 'current', 'B1:p', 'B1:p')).meter, held('indeterminate'));
  addPart(circuit, 'battery');
  wire(circuit, 'B1:n', 'B2:n');
  assert.deepEqual(solve(meter(circuit, 'current', 'B1:p', 'B2:p')).meter, held('indeterminate'));
  breakFeed(circuit);
  wire(circuit, 'B1:p', 'B2:p');
  expectReading(meter(circuit, 'current', 'B1:p', '@top-left'), .012);
  assert.deepEqual(solve(circuit).parts.get('B1').current, null);
});

test('resistance solves series and parallel networks without energizing the workbench', () => {
  const series = emptyCircuit('Passive series');
  addPart(series, 'resistor', 470); addPart(series, 'resistor', 530);
  wire(series, 'R1:b', 'R2:a');
  expectReading(meter(series, 'resistance', 'R1:a', 'R2:b'), 1000);
  const measured = solve(series);
  near(measured.parts.get('R1').current, 0);
  near(measured.parts.get('R2').voltage, 0);
  assert.equal(measured.nodeVolts.get('R1:a'), null);
  const parallel = templateCircuit('parallel');
  erase(parallel, 'component', 'B1');
  parallel.components.find(item => item.id === 'R2').ohms = 1000;
  expectReading(meter(parallel, 'resistance', 'R1:a', 'R1:b'), 500);
  expectReading(meter(parallel, 'resistance', 'R1:b', 'R1:a'), 500);
});

test('resistance distinguishes ideal zero, an open path and attached supply terminals', () => {
  const circuit = emptyCircuit('Passive and powered islands');
  addPart(circuit, 'resistor', 1000); addPart(circuit, 'resistor', 1000);
  addPart(circuit, 'battery'); addPart(circuit, 'battery');
  expectReading(meter(circuit, 'resistance', 'R1:a', 'R1:b'), 1000);
  assert.deepEqual(solve(meter(circuit, 'resistance', 'R1:a', 'R2:b')).meter, held('open'));
  wire(circuit, 'R1:a', 'R1:b');
  expectReading(meter(circuit, 'resistance', 'R1:a', 'R1:b'), 0);
  wire(circuit, 'R1:b', 'B2:n');
  assert.deepEqual(solve(circuit).meter, held('powered'));
  assert.deepEqual(solve(meter(circuit, 'resistance', 'R1:a', 'R1:a')).meter, held('powered'));
  assert.deepEqual(solve(meter(circuit, 'continuity', 'R1:a', 'R1:b')).meter, held('powered'));
});

test('continuity uses the unrounded inclusive 50 ohm boundary and follows the switch', () => {
  const circuit = emptyCircuit('Continuity');
  const resistor = addPart(circuit, 'resistor', 49);
  meter(circuit, 'continuity', 'R1:a', 'R1:b');
  for (const [value, status] of [[49, 'connected'], [50, 'connected'], [50.000001, 'disconnected'], [51, 'disconnected']]) {
    resistor.ohms = value;
    expectReading(circuit, value, status);
  }
  const switchCircuit = templateCircuit('switch'); erase(switchCircuit, 'component', 'B1');
  meter(switchCircuit, 'continuity', 'S1:a', 'S1:b');
  expectReading(switchCircuit, 0, 'connected');
  switchCircuit.components.find(item => item.type === 'switch').closed = false;
  assert.deepEqual(solve(switchCircuit).meter, held('open'));
});

test('routes, detach operations and versioned import preserve only valid meter references', () => {
  const legacy = legacyFixture();
  const upgraded = importCircuit(JSON.stringify(legacy));
  assert.equal(upgraded.version, 10);
  assert.equal(upgraded.meter, null);
  assert.deepEqual(upgraded.probe, legacy.probe);
  meter(upgraded, 'voltage', '@midpoint', 'G1:g');
  assert.deepEqual(importCircuit(exportCircuit(upgraded)), upgraded);
  for (const [error, patch] of [['meter', { mode: 'ac' }], ['meter', { port: 'usb' }], ['terminal', { red: 'unknown:a' }]]) {
    const invalid = { ...upgraded, meter: { ...upgraded.meter, ...patch } };
    assert.throws(() => validateCircuit(invalid), { message: error });
  }
  erase(upgraded, 'junction', 'midpoint');
  assert.equal(upgraded.meter.red, null);
  assert.equal(upgraded.probe.p, null);
  erase(upgraded, 'component', 'G1');
  assert.equal(upgraded.meter.black, null);
});

test('V1 storage remains recoverable when first saving the new schema fails, and deletions stay deleted after migration', () => {
  const legacy = legacyFixture();
  const snapshot = JSON.stringify([legacy]);
  const values = new Map([[v1StorageKey, snapshot]]);
  let writable = false;
  const storage = { getItem: key => values.get(key), setItem: (key, value) => {
    if (!writable) throw new Error('quota');
    values.set(key, value);
  } };
  const fresh = templateCircuit('ohms-law');
  assert.deepEqual(readSaved(storage), [validateCircuit(legacy)]);
  assert.throws(() => saveCircuit(storage, fresh), /quota/);
  assert.equal(values.has(currentStorageKey), false);
  assert.deepEqual(readSaved(storage), [validateCircuit(legacy)]);
  writable = true;
  saveCircuit(storage, fresh);
  assert.equal(values.get(v1StorageKey), snapshot);
  assert.deepEqual(readSaved(storage).map(c => c.id), [fresh.id, legacy.id]);
  deleteSaved(storage, legacy.id);
  assert.deepEqual(readSaved(storage).map(c => c.id), [fresh.id]);
});

for (const language of ['id', 'en']) {
  test(`multimeter exercises load usable circuits with the expected solution in ${language}`, () => {
    const points = {
      voltage: ['B1:p', 'B1:n', 12, 'ok'], current: ['@top-left', 'R1:a', .012, 'ok'],
      resistance: ['R1:a', 'R1:b', 500, 'ok'], continuity: ['S1:a', 'S1:b', 0, 'connected'], diode: ['D1:a', 'D1:k', .70005, 'ok']
    };
    for (const lesson of meterLessons) {
      const circuit = meterLessonCircuit(lesson, language);
      assert.equal(circuit.name, lesson[language].title);
      assert.deepEqual(circuit.meter, { mode: lesson.mode, port: lesson.mode === 'current' ? 'amp' : 'v-ohm', red: null, black: null });
      if (lesson.mode === 'current') {
        const offeredWire = circuit.wires.find(w => w.a === '@top-left' && w.b === 'R1:a');
        erase(circuit, 'wire', offeredWire.id);
      }
      const [red, black, value, status] = points[lesson.mode];
      expectReading(meter(circuit, lesson.mode, red, black), value, status);
    }
  });
}

test('buzzer starts only with an enabled audio context and stops when commanded', async () => {
  const activity = [];
  class Audio {
    state = 'suspended';
    destination = {};
    async resume() { this.state = 'running'; }
    createGain() {
      return { gain: {}, connect() {}, disconnect() {} };
    }
    createOscillator() {
      return { frequency: {}, connect() {}, disconnect() {}, start: () => activity.push('start'), stop: () => activity.push('stop') };
    }
  }
  const buzzer = new ContinuityBuzzer(Audio);
  assert.equal(buzzer.update(true), false);
  assert.equal(await buzzer.enable(), true);
  assert.equal(buzzer.update(false), false);
  assert.equal(buzzer.update(true), true);
  assert.equal(buzzer.update(true), true);
  assert.equal(buzzer.update(false), false);
  assert.deepEqual(activity, ['start', 'stop']);
  assert.equal(await new ContinuityBuzzer().enable(), false);
});
