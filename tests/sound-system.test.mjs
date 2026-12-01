import assert from 'node:assert/strict';
import test from 'node:test';
import { exportCircuit, importCircuit, part, wire } from '../lab-assets/model.mjs';
import { scopeMeasurements, scopeWindow } from '../lab-assets/scope.mjs';
import { soundSystemFaults, soundSystemMixerSlug, soundSystemOutputSlug, soundSystemParts,
  soundSystemSlug, soundSystemToneSlug, soundSystemWiring } from '../lab-assets/sound-system-templates.mjs';
import { templateCircuit } from '../lab-assets/templates.mjs';
import { TransientRun } from '../lab-assets/transient.mjs';

const component = (circuit, id) => circuit.components.find(item => item.id === id);

function capture(circuit, run = new TransientRun()) {
  const end = run.elapsed + 650;
  assert.deepEqual(run.synchronize(circuit).warnings, []);
  let result;
  while (run.elapsed < end) {
    const step = run.advance(circuit, Math.min(50, end - run.elapsed));
    assert.ok(step.advanced, JSON.stringify(step.result.warnings));
    assert.deepEqual(step.result.warnings, []);
    result = step.result;
  }
  const { points } = scopeWindow(run.scopeSamples, circuit.scope);
  const measure = channel => scopeMeasurements(points, channel, false, true);
  return { ch1: measure('ch1'), ch2: measure('ch2'), points, result };
}

function near(actual, expected, tolerance = .005) {
  assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance, `${actual} outside ${expected} ± ${tolerance}`);
}

test('the healthy mono circuit shows the stated levels from both inputs to the 8 Ω load', () => {
  const circuit = templateCircuit(soundSystemSlug, 'id');
  assert.equal(component(circuit, 'R7').ohms, 8);
  assert.equal(circuit.scope.reference, 'G1:g');
  const run = new TransientRun();
  for (const [pin, vpp] of [['R1:a', .3], ['R2:a', .2], ['U1:out', 1], ['T1:c', 1], ['U2:plus', .25], ['U2:out', .25], ['R7:a', .25]]) {
    circuit.scope.ch2 = pin;
    const reading = capture(circuit, run);
    near(reading.ch1.vpp, .3);
    near(reading.ch2.vpp, vpp);
  }
  const output = templateCircuit(soundSystemOutputSlug);
  const reading = capture(output);
  near(reading.ch1.vpp, .25);
  near(reading.ch2.vpp, .25);
  near(reading.ch2.frequency, 10);
  assert.ok(reading.points.every(point => Math.abs(point.ch1 - point.ch2) < .001));
});

test('the mixer measures A, B and A+B and only its peaks clip at high gain', () => {
  const circuit = templateCircuit(soundSystemMixerSlug);
  const run = new TransientRun();
  const a = component(circuit, 'S1');
  const b = component(circuit, 'S2');
  b.closed = false;
  near(capture(circuit, run).ch2.vpp, .6);
  a.closed = false;
  b.closed = true;
  near(capture(circuit, run).ch2.vpp, .4);
  a.closed = true;
  near(capture(circuit, run).ch2.vpp, 1);
  const feedback = component(circuit, 'R3');
  feedback.ohms = 100000;
  const clipped = capture(circuit, run);
  near(clipped.ch1.vpp, .3);
  near(clipped.ch2.min, -2);
  near(clipped.ch2.max, 2);
  const nearPeak = clipped.points.filter(point => point.ch1 > .135);
  assert.ok(nearPeak.length > 5 && nearPeak.every(point => Math.abs(point.ch2 + 2) < .001));
  feedback.ohms = 20000;
  near(capture(circuit, run).ch2.vpp, 1);
});

test('the selectable RC filter attenuates 20 Hz more than 5 Hz, with live bypass at either frequency', () => {
  const circuit = templateCircuit(soundSystemToneSlug);
  const select = component(circuit, 'T1');
  let run = new TransientRun();
  near(capture(circuit, run).ch2.vpp, .5834);
  select.position = 'charge';
  near(capture(circuit, run).ch2.vpp, 1);
  for (const id of ['FG1', 'FG2']) component(circuit, id).signal.frequency = 5;
  circuit.scope.timeDiv = .05;
  run = new TransientRun();
  near(capture(circuit, run).ch2.vpp, 1);
  select.position = 'discharge';
  const filtered = capture(circuit, run);
  near(filtered.ch1.vpp, 1);
  near(filtered.ch2.vpp, .8594);
  near(filtered.ch2.frequency, 5);
});

test('the four fault links open distinct faults that can be diagnosed and repaired while the simulation runs', () => {
  const input = templateCircuit(soundSystemFaults.input);
  const inputRun = new TransientRun();
  near(capture(input, inputRun).ch2.vpp, .4);
  component(input, 'S2').closed = false;
  input.scope.ch2 = 'R1:a';
  const disconnected = capture(input, inputRun);
  near(disconnected.ch1.vpp, .3);
  near(disconnected.ch2.vpp, 0);
  input.scope.ch2 = 'U1:out';
  near(capture(input, inputRun).ch2.vpp, 0);
  component(input, 'S1').closed = true;
  near(capture(input, inputRun).ch2.vpp, .6);
  component(input, 'S2').closed = true;
  near(capture(input, inputRun).ch2.vpp, 1);

  const clipping = templateCircuit(soundSystemFaults.clipping);
  const clipRun = new TransientRun();
  const clipped = capture(clipping, clipRun);
  near(clipped.ch1.vpp, .3);
  near(clipped.ch2.max, 2);
  near(clipped.ch2.min, -2);
  component(clipping, 'R3').ohms = 20000;
  near(capture(clipping, clipRun).ch2.vpp, 1);

  const tone = templateCircuit(soundSystemFaults.tone);
  const toneRun = new TransientRun();
  const attenuated = capture(tone, toneRun);
  near(attenuated.ch1.vpp, 1);
  near(attenuated.ch2.vpp, .0767);
  component(tone, 'T1').position = 'charge';
  near(capture(tone, toneRun).ch2.vpp, 1);
  component(tone, 'T1').position = 'discharge';
  component(tone, 'C1').microfarads = 2.2;
  near(capture(tone, toneRun).ch2.vpp, .5834);

  const load = templateCircuit(soundSystemFaults.load);
  const loadRun = new TransientRun();
  const open = capture(load, loadRun);
  near(open.ch1.vpp, .25);
  near(open.ch2.vpp, 0);
  component(load, 'S3').closed = true;
  near(capture(load, loadRun).ch2.vpp, .25);
});

test('following the three worksheet stages from the prewired supplies produces a saveable, repairable system', () => {
  const circuit = templateCircuit(soundSystemSlug, 'en', { assembly: true });
  assert.deepEqual(circuit.components.map(item => item.id), ['FG1', 'FG2', 'B1', 'B2', 'G1']);
  assert.equal(circuit.scope.ch1, 'FG1:p');
  assert.equal(circuit.scope.ch2, null);
  const boundaries = [0, 6, 11, soundSystemParts.length];
  const checks = [['U1:out', 1], ['T1:c', 1], ['R7:a', .25]];
  for (const [i, stage] of soundSystemWiring.entries()) {
    for (const [id, type, value, rotation, x, y] of soundSystemParts.slice(boundaries[i], boundaries[i + 1])) {
      const item = part(circuit, type, x, y);
      assert.equal(item.id, id);
      item.rotation = rotation;
      if (type === 'resistor') item.ohms = value;
      if (type === 'capacitor') item.microfarads = value;
      if (type === 'switch') item.closed = value;
      if (type === 'changeover') item.position = value;
      circuit.components.push(item);
    }
    for (const [from, ...to] of stage) for (const pin of to) assert.ok(wire(circuit, from, pin));
    circuit.scope.ch2 = checks[i][0];
    near(capture(circuit).ch2.vpp, checks[i][1]);
    if (i === 1) {
      circuit.scope.ch2 = 'R5:b';
      near(capture(circuit).ch2.vpp, .25);
    }
  }
  const saved = importCircuit(exportCircuit(circuit));
  const run = new TransientRun();
  const a = component(saved, 'S1');
  const b = component(saved, 'S2');
  const filter = component(saved, 'T1');
  const cable = component(saved, 'S3');
  b.closed = false;
  near(capture(saved, run).ch2.vpp, .15);
  a.closed = false;
  b.closed = true;
  near(capture(saved, run).ch2.vpp, .10);
  a.closed = true;
  near(capture(saved, run).ch2.vpp, .25);
  filter.position = 'discharge';
  near(capture(saved, run).ch2.vpp, .1956, .015);
  filter.position = 'charge';
  cable.closed = false;
  near(capture(saved, run).ch2.vpp, 0);
  cable.closed = true;
  near(capture(saved, run).ch2.vpp, .25);
});
