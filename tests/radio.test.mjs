import assert from 'node:assert/strict';
import test from 'node:test';
import { exportCircuit, importCircuit, part, wire } from '../lab-assets/model.mjs';
import { scopeMeasurements, scopeWindow } from '../lab-assets/scope.mjs';
import { templateCircuit } from '../lab-assets/templates.mjs';
import { TransientRun } from '../lab-assets/transient.mjs';

function runTo(circuit, run, milliseconds) {
  while (run.elapsed < milliseconds) {
    const step = run.advance(circuit, Math.min(50, milliseconds - run.elapsed));
    assert.ok(step.advanced, JSON.stringify(step.result.warnings));
  }
}

function openExample(slug) {
  const circuit = importCircuit(exportCircuit(templateCircuit(slug, 'id')));
  const run = new TransientRun();
  assert.deepEqual(run.synchronize(circuit).warnings, []);
  runTo(circuit, run, 3000);
  return { circuit, run };
}

function readOutput(circuit, run) {
  return scopeMeasurements(scopeWindow(run.scopeSamples, circuit.scope).points, 'ch2', false, true);
}

function span(run, channel, since) {
  const readings = run.scopeSamples.filter(sample => sample.time >= since).map(sample => sample[channel]);
  assert.ok(readings.length > 100 && readings.every(Number.isFinite));
  return Math.max(...readings) - Math.min(...readings);
}

function near(actual, expected, tolerance) {
  assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance, `${actual} outside ${expected} ± ${tolerance}`);
}

test('MW recovers the AM envelope, loses output when the detector path opens, and recovers after repair', () => {
  const { circuit, run } = openExample('radio-mw-am');
  const baseline = readOutput(circuit, run);
  near(baseline.frequency, 1, .01);
  near(baseline.vpp, 2.77, .06);

  const isolator = circuit.components.find(item => item.id === 'S1');
  isolator.closed = false;
  run.synchronize(circuit);
  runTo(circuit, run, 4500);
  assert.ok(span(run, 'ch1', 4) > 14);
  assert.ok(span(run, 'ch2', 4) < .02);
  assert.ok(Math.abs(run.scopeSamples.at(-1).ch2) < .001);

  isolator.closed = true;
  run.synchronize(circuit);
  runTo(circuit, run, 7500);
  const restored = readOutput(circuit, run);
  near(restored.frequency, 1, .01);
  near(restored.vpp, baseline.vpp, .06);
});

test('SW receives the selected AM signal and rejects it when the tuner is moved off frequency', () => {
  const { circuit, run } = openExample('radio-sw-tuning');
  const tuned = readOutput(circuit, run);
  near(tuned.frequency, 1, .01);
  near(tuned.vpp, 3.53, .04);

  circuit.components.find(item => item.id === 'C1').microfarads = 112.6;
  const detuned = new TransientRun();
  detuned.synchronize(circuit);
  runTo(circuit, detuned, 3000);
  assert.ok(span(detuned, 'ch1', 2) < 2.2);
  assert.ok(span(detuned, 'ch2', 2) < .31);
});

test('FM slope detection recovers 2 Hz and loses most output swing at the carrier center', () => {
  const { circuit, run } = openExample('radio-fm-slope');
  const output = readOutput(circuit, run);
  near(output.frequency, 2, .02);
  near(output.vpp, 1.28, .04);

  circuit.components.find(item => item.id === 'C1').microfarads = 44;
  const centered = new TransientRun();
  centered.synchronize(circuit);
  runTo(circuit, centered, 3000);
  assert.ok(span(centered, 'ch1', 2) > 11);
  assert.ok(span(centered, 'ch2', 2) < .38);
});

test('the prewired test source becomes a working MW receiver using the syllabus connections', () => {
  const circuit = importCircuit(exportCircuit(templateCircuit('radio-mw-am', 'id', { assembly: true })));
  assert.deepEqual(circuit.components.map(item => item.id), ['G1', 'FG1', 'FG2', 'FG3']);
  assert.equal(circuit.scope.reference, 'G1:g');
  assert.equal(circuit.scope.ch1, null);
  assert.equal(circuit.scope.ch2, null);
  assert.ok(circuit.wires.some(({ a, b }) => a === '@input' || b === '@input'));

  for (const [type, x, y, properties] of [
    ['resistor', 235, 132, { ohms: 550 }],
    ['resistor', 775, 253, { ohms: 22000, rotation: 90 }],
    ['resistor', 993, 132, { ohms: 47000 }],
    ['inductor', 350, 253, { henries: 1, rotation: 90 }],
    ['capacitor', 460, 253, { microfarads: 112.6, rotation: 90 }],
    ['capacitor', 880, 253, { microfarads: 4.7, rotation: 90 }],
    ['capacitor', 1106, 253, { microfarads: 1.5, rotation: 90 }],
    ['switch', 565, 132, { closed: true }],
    ['diode', 678, 132, {}],
    ['ground', 720, 426, {}]
  ]) circuit.components.push(Object.assign(part(circuit, type, x, y), properties));

  for (const [source, ...ends] of [
    ['@input', 'R1:a'],
    ['R1:b', 'L1:a', 'C1:a', 'S1:a'],
    ['S1:b', 'D1:a'],
    ['D1:k', 'R2:a', 'C2:a', 'R3:a'],
    ['R3:b', 'C3:a'],
    ['G2:g', 'L1:b', 'C1:b', 'R2:b', 'C2:b', 'C3:b']
  ]) for (const end of ends) assert.ok(wire(circuit, source, end));

  Object.assign(circuit.scope, { ch1: 'R1:b', ch2: 'C3:a' });
  const reopened = importCircuit(exportCircuit(circuit));
  const run = new TransientRun();
  assert.deepEqual(run.synchronize(reopened).warnings, []);
  runTo(reopened, run, 3000);
  const output = readOutput(reopened, run);
  near(output.frequency, 1, .01);
  near(output.vpp, 2.77, .06);
});
