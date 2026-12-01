import assert from 'node:assert/strict';
import test from 'node:test';
import { exportCircuit, importCircuit, part, wire } from '../lab-assets/model.mjs';
import { scopeMeasurements, scopeWindow } from '../lab-assets/scope.mjs';
import { solve } from '../lab-assets/solver.mjs';
import { templateCircuit } from '../lab-assets/templates.mjs';
import { TransientRun } from '../lab-assets/transient.mjs';
import { amplifierAssemblyStages } from '../tools/amplifier-course.mjs';

const partById = (circuit, id) => circuit.components.find(item => item.id === id);

function near(actual, expected, tolerance = .01) {
  assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance, `${actual} outside ${expected} ± ${tolerance}`);
}

function capture(circuit, run, duration = 2000) {
  const end = run.elapsed + duration;
  let result = run.synchronize(circuit);
  assert.deepEqual(result.warnings, []);
  while (run.elapsed < end) {
    const step = run.advance(circuit, Math.min(50, end - run.elapsed));
    assert.ok(step.advanced, JSON.stringify(step.result.warnings));
    result = step.result;
    assert.deepEqual(result.warnings, []);
  }
  const { points } = scopeWindow(run.scopeSamples, circuit.scope);
  return {
    result, points,
    input: scopeMeasurements(points, 'ch1', false, true),
    output: scopeMeasurements(points, 'ch2', false, true)
  };
}

function verifyFlat({ points }) {
  assert.ok(points.length > 100);
  assert.ok(points.every(({ ch2 }) => Number.isFinite(ch2) && Math.abs(ch2) < .003));
}

test('the DC amplifier exercise distinguishes healthy bias from cutoff with the same 9 V supply', () => {
  const circuit = templateCircuit('amplifier-bias', 'id');
  const measure = (expected) => {
    const result = solve(circuit);
    near(result.voltageBetween('S1:b', 'G1:g'), 9);
    for (const [pin, target] of Object.entries(expected)) near(result.voltageBetween('Q1:' + pin, 'G1:g'), target);
  };
  assert.ok(!circuit.components.some(({ type }) => type === 'generator'));
  measure({ b: 1.51, e: .81, c: 5.22 });
  partById(circuit, 'R2').ohms = 2200;
  measure({ b: .40, e: 0, c: 9 });
  partById(circuit, 'R2').ohms = 10000;
  measure({ b: 1.51, e: .81, c: 5.22 });
});

test('each of the four mono-amplifier faults can be distinguished and repaired', () => {
  const circuit = importCircuit(exportCircuit(templateCircuit('amplifier-mono', 'id')));
  let run = new TransientRun();
  const checkHealthy = () => {
    const { result, input, output } = capture(circuit, run);
    near(result.voltageBetween('S1:b', 'G1:g'), 9);
    near(input.vpp, .2);
    near(output.vpp, .82);
    near(output.frequency, 10);
    near((output.min + output.max) / 2, 0);
  };
  checkHealthy();

  partById(circuit, 'S1').closed = false;
  run = new TransientRun();
  const down = capture(circuit, run);
  near(down.result.meter.value, 0, .04);
  near(down.input.vpp, .2);
  verifyFlat(down);
  partById(circuit, 'S1').closed = true;
  checkHealthy();

  partById(circuit, 'S2').closed = false;
  const disconnected = capture(circuit, run);
  near(disconnected.input.vpp, .2);
  near(disconnected.result.meter.value, 9);
  verifyFlat(disconnected);
  circuit.scope.ch2 = 'Q1:b';
  const base = capture(circuit, run);
  assert.ok(base.points.every(({ ch2 }) => Math.abs(ch2 - 1.513) < .005));
  partById(circuit, 'S2').closed = true;
  circuit.scope.ch2 = 'R6:a';
  checkHealthy();

  const collector = 'Q1:c';
  const reference = 'G1:g';
  partById(circuit, 'R2').ohms = 2200;
  const wrongBias = capture(circuit, run);
  near(wrongBias.input.vpp, .2);
  near(wrongBias.result.voltageBetween(collector, reference), 8.63);
  near(wrongBias.result.meter.value, 9);
  verifyFlat(wrongBias);
  partById(circuit, 'R2').ohms = 10000;
  checkHealthy();

  partById(circuit, 'R6').ohms = 47;
  const heavy = capture(circuit, run);
  near(heavy.input.vpp, .2);
  near(heavy.result.meter.value, 9);
  near(heavy.output.vpp, .22);
  partById(circuit, 'R6').ohms = 1000;
  checkHealthy();
});

test('the published wiring tables give 0.91 Vpp at Q1 and a saveable two-transistor amplifier', () => {
  const circuit = templateCircuit('amplifier-mono', 'id', { assembly: true });
  assert.deepEqual(circuit.components.map(item => item.id), ['B1', 'S1', 'G1', 'FG1', 'S2']);
  assert.equal(circuit.scope.reference, 'G1:g');
  assert.equal(circuit.scope.ch1, 'FG1:p');
  assert.equal(circuit.scope.ch2, null);

  for (const [stage, { parts, wires }] of amplifierAssemblyStages.entries()) {
    for (const [i, [id, type, value, rotation = 0]] of parts.entries()) {
      const item = part(circuit, type, 350 + i * 120, 205 + stage * 150);
      assert.equal(item.id, id);
      item.rotation = rotation;
      if (type === 'resistor') item.ohms = value;
      if (type === 'capacitor') item.microfarads = value;
      circuit.components.push(item);
    }
    for (const [from, ...targets] of wires) for (const target of targets) {
      assert.ok(wire(circuit, from, target), `${from} ↔ ${target}`);
    }
    circuit.scope.ch2 = stage === 0 ? 'Q1:c' : 'R6:a';
    const { input, output } = capture(circuit, new TransientRun());
    near(input.vpp, .2);
    near(output.vpp, stage === 0 ? .91 : .82);
    near(output.frequency, 10);
  }
  const reopened = importCircuit(exportCircuit(circuit));
  assert.equal(reopened.components.filter(({ type }) => type === 'npn').length, 2);
  const run = new TransientRun();
  const complete = capture(reopened, run);
  near(complete.output.vpp, .82);
  near((complete.output.min + complete.output.max) / 2, 0);
  partById(reopened, 'S2').closed = false;
  verifyFlat(capture(reopened, run));
  partById(reopened, 'S2').closed = true;
  near(capture(reopened, run).output.vpp, .82);
});
