import assert from 'node:assert/strict';
import test from 'node:test';
import { exportCircuit, importCircuit, part, wire } from '../lab-assets/model.mjs';
import { scopeMeasurements, scopeWindow } from '../lab-assets/scope.mjs';
import { templateCircuit } from '../lab-assets/templates.mjs';
import { classABSlug, classBSlug } from '../lab-assets/class-ab-templates.mjs';
import { TransientRun } from '../lab-assets/transient.mjs';
import { classABParts, classABWiring } from '../tools/class-ab-course.mjs';

const partById = (circuit, id) => circuit.components.find(item => item.id === id);
const drop = (result, id) => result.voltageBetween(id + ':a', id + ':b');

function near(actual, expected, tolerance = .006) {
  assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance, `${actual} outside ${expected} ± ${tolerance}`);
}

function capture(circuit, run, duration = 700) {
  let result = run.synchronize(circuit);
  const end = run.elapsed + duration;
  while (run.elapsed < end) {
    const step = run.advance(circuit, Math.min(50, end - run.elapsed));
    assert.ok(step.advanced);
    result = step.result;
    assert.deepEqual(result.warnings, []);
  }
  const { points } = scopeWindow(run.scopeSamples, circuit.scope);
  return { result, points, output: scopeMeasurements(points, 'ch2', false, true) };
}

function bias(circuit, volts) {
  for (const id of ['B3', 'B4']) partById(circuit, id).volts = volts;
}

function nearZeroCrossing(points) {
  return points.reduce((a, b) => Math.abs(b.ch1 - .39) < Math.abs(a.ch1 - .39) ? b : a);
}

test('class B passes opposite half-cycles and has a measurable dead zone', () => {
  const circuit = templateCircuit(classBSlug, 'id');
  const fg = partById(circuit, 'FG1');
  fg.signal.frequency = 2.5;
  const small = new TransientRun();
  small.synchronize(circuit);
  const plus = small.advance(circuit, 100).result;
  near(drop(plus, 'R3'), .0559, .0003);
  near(drop(plus, 'R4'), 0, .0001);
  small.advance(circuit, 100);
  const minus = small.advance(circuit, 100).result;
  near(drop(minus, 'R3'), 0, .0001);
  near(drop(minus, 'R4'), .0559, .0003);
  fg.signal.frequency = 10;
  const reading = capture(circuit, new TransientRun());
  near(reading.output.vpp, 2.46);
  near(nearZeroCrossing(reading.points).ch2, 0, .0001);
});

test('class AB bias, clipping and three faults give distinct signatures and recover', () => {
  const circuit = templateCircuit(classABSlug, 'en');
  const run = new TransientRun();
  const { output, points } = capture(circuit, run);
  near(output.vpp, 3.86);
  near(nearZeroCrossing(points).ch2, .379, .002);

  const generator = partById(circuit, 'FG1');
  generator.signal.amplitude = 12;
  const clipping = capture(circuit, run);
  near(clipping.output.min, -4.584);
  near(clipping.output.max, 4.584);
  assert.ok(clipping.points.filter(p => p.ch1 > 5.5).every(p => p.ch2 > 4.5 && p.ch2 < 4.59));
  generator.signal.amplitude = 4;
  near(capture(circuit, run).output.vpp, 3.86);

  bias(circuit, .35);
  const low = capture(circuit, run);
  near(low.output.vpp, 3.12);
  near(nearZeroCrossing(low.points).ch2, .038, .002);
  bias(circuit, .74);
  near(capture(circuit, run).output.vpp, 3.86);

  const input = partById(circuit, 'T1');
  input.position = 'discharge';
  let idle = capture(circuit, run);
  near(drop(idle.result, 'R3'), .03155, .00015);
  near(drop(idle.result, 'R4'), .03155, .00015);
  bias(circuit, .95);
  idle = capture(circuit, run);
  near(drop(idle.result, 'R3'), .1972, .0003);
  bias(circuit, .74);
  near(drop(capture(circuit, run).result, 'R3'), .03155, .00015);
  input.position = 'charge';
  near(capture(circuit, run).output.vpp, 3.86);

  const branch = partById(circuit, 'S1');
  branch.closed = false;
  const failed = capture(circuit, run);
  near(failed.output.min, 0);
  near(failed.output.max, 1.93);
  branch.closed = true;
  const restored = capture(circuit, run);
  near(restored.output.min, -1.93);
  near(restored.output.max, 1.93);
});

test('the worksheet builds a saveable mono class AB stage from just the prewired supplies', () => {
  const circuit = templateCircuit(classABSlug, 'id', { assembly: true });
  assert.deepEqual(circuit.components.map(item => item.id), ['B1', 'B2', 'FG1', 'G1', 'T1']);
  assert.equal(circuit.scope.reference, 'G1:g');
  assert.equal(circuit.scope.ch2, null);
  for (const [i, [id, type, value, rotation = 0]] of classABParts.entries()) {
    const item = part(circuit, type, 450 + i * 100, 130);
    assert.equal(item.id, id);
    item.rotation = rotation;
    if (type === 'resistor') item.ohms = value;
    if (type === 'battery') item.volts = value;
    circuit.components.push(item);
  }
  for (const [start, ...targets] of classABWiring) for (const target of targets) assert.ok(wire(circuit, start, target));
  circuit.scope.ch2 = 'R5:a';
  const reopened = importCircuit(exportCircuit(circuit));
  const input = partById(reopened, 'T1');
  input.position = 'discharge';
  const run = new TransientRun();
  const idle = capture(reopened, run);
  near(drop(idle.result, 'R3') / 10, .00316, .00002);
  near(idle.result.voltageBetween('R5:a', 'G1:g'), 0);
  input.position = 'charge';
  const output = capture(reopened, run).output;
  near(output.vpp, 3.86);
  near(output.frequency, 10);
  partById(reopened, 'S1').closed = false;
  near(capture(reopened, run).output.min, 0);
  partById(reopened, 'S1').closed = true;
  near(capture(reopened, run).output.vpp, 3.86);
});
