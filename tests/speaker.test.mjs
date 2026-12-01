import assert from 'node:assert/strict';
import test from 'node:test';
import { exportCircuit, importCircuit, part, wire } from '../lab-assets/model.mjs';
import { scopeMeasurements, scopeWindow } from '../lab-assets/scope.mjs';
import { solve } from '../lab-assets/solver.mjs';
import { templateCircuit } from '../lab-assets/templates.mjs';
import { TransientRun } from '../lab-assets/transient.mjs';
import { speakerAssemblyParts, speakerAssemblyWires } from '../tools/speaker-course.mjs';

const component = (circuit, id) => circuit.components.find(item => item.id === id);

function near(actual, expected, tolerance = .005) {
  assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance, `${actual} outside ${expected} ± ${tolerance}`);
}

function measure(circuit, run, duration = 1000, expectedWarnings = []) {
  const end = run.elapsed + duration;
  let result = run.synchronize(circuit);
  assert.deepEqual(result.warnings, expectedWarnings);
  while (run.elapsed < end) {
    const step = run.advance(circuit, Math.min(50, end - run.elapsed));
    result = step.result;
    assert.ok(step.advanced, JSON.stringify(result.warnings));
    assert.deepEqual(result.warnings, expectedWarnings);
  }
  const { points } = scopeWindow(run.scopeSamples, circuit.scope);
  return { result, ch1: scopeMeasurements(points, 'ch1', false, true), ch2: scopeMeasurements(points, 'ch2', false, true) };
}

test('speaker cable continuity distinguishes 0 Ω, OL, and an isolated 8 Ω load', () => {
  const circuit = templateCircuit('speaker-continuity', 'id');
  assert.deepEqual(solve(circuit).meter, { value: 0, status: 'connected' });
  component(circuit, 'S1').closed = false;
  assert.equal(solve(circuit).meter.status, 'open');
  component(circuit, 'S1').closed = true;
  assert.equal(solve(circuit).meter.status, 'connected');
  Object.assign(circuit.meter, { mode: 'resistance', red: 'R1:a', black: 'R1:b' });
  near(solve(circuit).meter.value, 8);
});

test('speaker volume changes amplitude at a fixed frequency', () => {
  const circuit = templateCircuit('speaker-volume', 'id');
  const run = new TransientRun();
  for (const [resistance, output] of [[1000, 1], [3000, 1.5], [1000, 1]]) {
    component(circuit, 'R2').ohms = resistance;
    const { ch1, ch2 } = measure(circuit, run);
    near(ch1.vpp, 2);
    near(ch2.vpp, output);
    near(ch1.frequency, 10);
    near(ch2.frequency, 10);
  }
});

test('the course amplifier verifies DC supply, gain, clipping at both rails, and recovery', () => {
  const circuit = templateCircuit('opamp-non-inverting');
  const run = new TransientRun();
  Object.assign(circuit.meter, { red: 'U2:high', black: 'U2:low' });
  const baseline = measure(circuit, run);
  near(baseline.result.meter.value, 12);
  near(baseline.ch1.vpp, 1);
  near(baseline.ch2.vpp, 3);
  component(circuit, 'FG1').signal.amplitude = 6;
  const clipping = measure(circuit, run);
  near(clipping.ch2.min, 0);
  near(clipping.ch2.max, 12);
  component(circuit, 'FG1').signal.amplitude = 1;
  near(measure(circuit, run).ch2.vpp, baseline.ch2.vpp);
});

test('crossover selects low and high frequencies and restores the tweeter after an open path', () => {
  const circuit = templateCircuit('speaker-crossover', 'id');
  let run = new TransientRun();
  const low = measure(circuit, run, 3000);
  near(low.ch1.vpp, 1.96, .02);
  near(low.ch2.vpp, .39, .02);
  near(low.ch1.frequency, 1);
  component(circuit, 'FG1').signal.frequency = 20;
  circuit.scope.timeDiv = .02;
  run = new TransientRun();
  const high = measure(circuit, run, 3000);
  near(high.ch1.vpp, .49, .02);
  near(high.ch2.vpp, 1.94, .02);
  near(high.ch2.frequency, 20);
  component(circuit, 'S1').closed = false;
  const lost = measure(circuit, run);
  near(lost.ch1.vpp, high.ch1.vpp);
  near(lost.ch2.vpp, 0);
  component(circuit, 'S1').closed = true;
  near(measure(circuit, run).ch2.vpp, high.ch2.vpp);
});

test('mono troubleshooting distinguishes power loss, an open driver cable and clipping, then restores the original output', () => {
  const circuit = templateCircuit('speaker-mono', 'id');
  const run = new TransientRun();
  const baseline = measure(circuit, run);
  near(baseline.result.meter.value, 2);
  near(baseline.ch1.vpp, .2);
  near(baseline.ch2.vpp, .4);

  component(circuit, 'S1').closed = false;
  const unpowered = measure(circuit, run, 1000, [{ code: 'ic-supply', id: 'U1' }]);
  near(unpowered.result.meter.value, 0);
  near(unpowered.ch1.vpp, .2);
  near(unpowered.ch2.vpp, 0);
  component(circuit, 'S1').closed = true;
  const powered = measure(circuit, run);
  near(powered.result.meter.value, 2);
  near(powered.ch2.vpp, .4);

  component(circuit, 'S2').closed = false;
  const disconnected = measure(circuit, run);
  near(disconnected.result.meter.value, 2);
  near(disconnected.ch2.vpp, 0);
  circuit.scope.ch2 = 'U1:out';
  near(measure(circuit, run).ch2.vpp, .4);

  component(circuit, 'FG1').signal.amplitude = 6;
  const clipping = measure(circuit, run);
  near(clipping.ch2.min, -2);
  near(clipping.ch2.max, 2);
  component(circuit, 'FG1').signal.amplitude = .4;
  near(measure(circuit, run).ch2.vpp, .4);
  component(circuit, 'S2').closed = true;
  circuit.scope.ch2 = 'R5:a';
  near(measure(circuit, run).ch2.vpp, baseline.ch2.vpp);
});

test('the syllabus wiring builds a working, saveable mono speaker from just the prewired sources', () => {
  const circuit = templateCircuit('speaker-mono', 'id', { assembly: true });
  assert.deepEqual(circuit.components.map(item => item.id), ['FG1', 'G1', 'B1', 'B2', 'S1']);
  assert.equal(circuit.scope.reference, 'G1:g');
  assert.equal(circuit.scope.ch1, null);
  assert.equal(circuit.scope.ch2, null);
  for (const [index, [id, type, ohms, rotation = 0]] of speakerAssemblyParts.entries()) {
    const item = part(circuit, type, 440 + index * 110, 130);
    assert.equal(item.id, id);
    item.rotation = rotation;
    if (ohms !== undefined) item.ohms = ohms;
    circuit.components.push(item);
  }
  for (const [source, ...targets] of speakerAssemblyWires) {
    for (const target of targets) assert.ok(wire(circuit, source, target), `${source} ↔ ${target}`);
  }
  Object.assign(circuit.scope, { ch1: 'R1:b', ch2: 'R5:a' });
  const reopened = importCircuit(exportCircuit(circuit));
  const run = new TransientRun();
  const baseline = measure(reopened, run);
  near(baseline.result.voltageBetween('U1:high', 'G1:g'), 2);
  near(baseline.result.voltageBetween('U1:low', 'G1:g'), -2);
  near(baseline.ch1.vpp, .2);
  near(baseline.ch2.vpp, .4);
  near(baseline.ch2.frequency, 10);

  component(reopened, 'R2').ohms = 3000;
  const louder = measure(reopened, run);
  near(louder.ch1.vpp, .3);
  near(louder.ch2.vpp, .6);
  component(reopened, 'R2').ohms = 1000;
  component(reopened, 'S2').closed = false;
  near(measure(reopened, run).ch2.vpp, 0);
  component(reopened, 'S2').closed = true;
  near(measure(reopened, run).ch2.vpp, baseline.ch2.vpp);
});
