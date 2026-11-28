import assert from 'node:assert/strict';
import test from 'node:test';
import { emptyMeter, erase, exportCircuit, importCircuit, part, readSaved, saveCircuit, wire } from '../lab-assets/model.mjs';
import { scopeMeasurements, scopeWindow } from '../lab-assets/scope.mjs';
import { defaultSignal, nextSquareEdge, signalVoltage, validSignal } from '../lab-assets/signals.mjs';
import { layout } from '../lab-assets/schematic.mjs';
import { solve } from '../lab-assets/solver.mjs';
import { templateCircuit } from '../lab-assets/templates.mjs';
import { TransientRun } from '../lab-assets/transient.mjs';

const near = (actual, expected, tolerance = 1e-9) =>
  assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance, `${actual} ≉ ${expected}`);

function fixture(slug, fields = {}, scope = {}) {
  const circuit = templateCircuit(slug);
  const generator = circuit.components.find(item => item.id === 'FG1');
  Object.assign(generator.signal, fields);
  Object.assign(circuit.scope, scope);
  const run = new TransientRun();
  run.synchronize(circuit);
  return { circuit, generator, run };
}

function advance(circuit, run, until) {
  let result;
  while (run.elapsed < until) {
    const step = run.advance(circuit, Math.min(100, until - run.elapsed));
    assert.ok(step.advanced, JSON.stringify(step.result.warnings));
    result = step.result;
  }
  return result;
}

const capture = ({ circuit, run }) => scopeWindow(run.scopeSamples, circuit.scope);

test('all generator waves honor amplitude, offset, phase and frequency limits', () => {
  const signal = { ...defaultSignal(), offset: 1 };
  for (const [shape, targets] of [
    ['sine', [1, 3, 1, -1, 1]], ['triangle', [-1, 1, 3, 1, -1]],
    ['square', [3, 3, -1, -1, 3]]
  ]) {
    signal.waveform = shape;
    for (const [index, target] of targets.entries()) near(signalVoltage(signal, index / 40), target);
  }
  for (const [key, invalid] of [['frequency', 50.01], ['frequency', 0], ['amplitude', 0],
    ['amplitude', 25], ['offset', -25], ['offset', 25], ['duty', 4], ['duty', 96]]) {
    assert.equal(validSignal({ ...signal, [key]: invalid }), false);
  }
  signal.duty = 25;
  const edge = nextSquareEdge(signal, 0);
  near(edge, .025);
  assert.equal(signalVoltage(signal, edge, true), 3);
  assert.equal(signalVoltage(signal, edge), -1);
  near(nextSquareEdge(signal, edge), .1);
});

test('resistor load and DMM use the same instantaneous voltage as CH1', () => {
  const { circuit, generator, run } = fixture('signal-waveforms');
  circuit.meter = { ...emptyMeter(), red: circuit.scope.ch1, black: circuit.scope.reference };
  run.synchronize(circuit);
  const result = advance(circuit, run, 25);
  near(result.meter.value, 3);
  near(run.scopeSamples.at(-1).ch1, 3);
  near(result.parts.get('R1').current, .003);
  advance(circuit, run, 500);
  const view = scopeWindow(run.scopeSamples, circuit.scope);
  assert.notEqual(view.trigger, null);
  near((view.trigger - view.start) / (view.end - view.start), .2);
  const measure = scopeMeasurements(view.points, 'ch1');
  near(measure.vpp, 4, .05); near(measure.period, .1, .001); near(measure.frequency, 10, .1);
  assert.equal(scopeMeasurements(view.points, 'ch2').vpp, null);
  const beforeSettings = run.scopeSamples;
  circuit.scope.ch1Div = 2;
  run.synchronize(circuit);
  assert.equal(run.scopeSamples, beforeSettings);
  generator.signal.waveform = 'triangle';
  near(run.synchronize(circuit).meter.value, -1);
  assert.equal(run.scopeSamples.length, 1);
  assert.equal(run.scopeSamples[0].time, .5);
  advance(circuit, run, 900);
  near(scopeMeasurements(scopeWindow(run.scopeSamples, circuit.scope).points, 'ch1').vpp, 4, .05);
});

test('a square edge changes CH1 immediately while the RC voltage stays continuous', () => {
  const { circuit, generator, run } = fixture('rc-square-response');
  const fall = advance(circuit, run, 500);
  const points = run.scopeSamples.filter(point => Math.abs(point.time - .5) < 1e-10);
  assert.deepEqual(points.map(point => point.ch1), [4, 0]);
  near(points[0].ch2, 3.973048, .001);
  near(points[1].ch2, points[0].ch2);
  near(fall.parts.get('C1').voltage, points[0].ch2);
  near(advance(circuit, run, 600).parts.get('C1').voltage, 1.462, .05);
  generator.signal.duty = 25;
  run.synchronize(circuit);
  advance(circuit, run, 1300);
  assert.deepEqual(run.scopeSamples.filter(point => point.time === 1.25).map(point => point.ch1), [4, 0]);
});

test('RC filter samples reproduce attenuation and phase below, near and above cutoff', () => {
  for (const [hz, amplitude, delay] of [[1, 3.387, .0893], [1.59, 2.830, .0786], [10, .629, .0225]]) {
    const item = fixture('rc-low-pass', { frequency: hz }, { timeDiv: hz < 2 ? .2 : .02 });
    advance(item.circuit, item.run, 5000);
    const reference = capture(item);
    const measure = scopeMeasurements(reference.points, 'ch2');
    near(measure.vpp, amplitude, .05);
    near(measure.period, 1 / hz, .01 / hz);
    near(measure.frequency, hz, .01 * hz);
    const previous = scopeMeasurements(reference.points.filter(point => point.time < reference.end - 1 / hz), 'ch2');
    if (previous.vpp !== null) near(measure.vpp, previous.vpp, .02);
    item.circuit.scope.trigger = 'ch2';
    const delayed = capture(item);
    assert.ok(reference.trigger !== null && delayed.trigger !== null);
    near(((delayed.trigger - reference.trigger) * hz + 1) % 1 / hz, delay, 3 / (360 * hz));
  }
});

test('trigger selects rising or falling crossings and incomplete captures have no frequency', () => {
  const item = fixture('signal-waveforms', { frequency: 50 }, { timeDiv: .005, level: 1, edge: 'falling' });
  assert.equal(scopeMeasurements(capture(item).points, 'ch1').period, null);
  advance(item.circuit, item.run, 110);
  const falling = capture(item);
  near(falling.trigger, .07, 1e-8);
  near(scopeMeasurements(falling.points, 'ch1').frequency, 50, .5);
  item.circuit.scope.edge = 'rising';
  near(capture(item).trigger, .06, 1e-8);
  item.circuit.scope.level = 5;
  assert.equal(capture(item).trigger, null);
  item.circuit.scope.reference = null;
  item.run.synchronize(item.circuit);
  assert.equal(item.run.scopeSamples.at(-1).ch1, null);
  const low = fixture('signal-waveforms', { frequency: .1 }, { timeDiv: 2, level: 1 });
  advance(low.circuit, low.run, 28500);
  near(scopeMeasurements(capture(low).points, 'ch1').frequency, .1, .001);
});

test('floating references stay indeterminate and a generator loaded by a diode still reports ideal-source conflicts', () => {
  const { circuit, run, generator } = fixture('signal-waveforms');
  const diode = part(circuit, 'diode', 300, 200);
  circuit.components.push(diode);
  circuit.scope.ch2 = 'D1:a';
  assert.equal(run.synchronize(circuit).voltageBetween(circuit.scope.ch2, circuit.scope.reference), null);
  const returnWire = circuit.wires.find(item => [item.a, item.b].includes('R1:b'));
  erase(circuit, 'wire', returnWire.id);
  wire(circuit, 'R1:b', 'D1:a'); wire(circuit, 'D1:k', 'FG1:n');
  run.synchronize(circuit);
  const result = advance(circuit, run, 25);
  assert.equal(result.parts.get('D1').region, 'forward');
  near(result.parts.get('D1').current, (3 - .7) / 1000.05);
  near(result.parts.get('FG1').voltage, 3);
  wire(circuit, 'FG1:p', 'FG1:n');
  assert.ok(run.synchronize(circuit).warnings.some(warning => warning.code === 'short'));
  assert.equal(run.advance(circuit, 100).advanced, false);
  circuit.wires.pop();
  const second = part(circuit, 'generator', 450, 120);
  second.signal = { ...generator.signal, offset: 2 };
  circuit.components.push(second);
  wire(circuit, 'FG1:p', 'FG2:p'); wire(circuit, 'FG1:n', 'FG2:n');
  assert.ok(solve(circuit).warnings.some(warning => warning.code === 'conflict'));
});

test('scope and signal settings survive v5 JSON and local storage while v4 capacitors migrate', () => {
  const item = fixture('rc-low-pass', { offset: 2 }, { cursorA: .24, cursorB: .33, ch2Div: .5, trigger: 'ch2', edge: 'falling', level: 1 });
  const originalPoint = layout(item.circuit).get('FG1:p');
  item.generator.rotation = 180;
  assert.notDeepEqual(layout(item.circuit).get('FG1:p'), originalPoint);
  assert.ok(item.circuit.wires.some(({ a, b }) => a === 'FG1:p' || b === 'FG1:p'));
  const legacy = templateCircuit('rc-charge-discharge');
  legacy.version = 4;
  delete legacy.scope;
  const memory = new Map([['ecschema.circuits.v4', JSON.stringify([legacy])]]);
  const storage = { getItem: key => memory.get(key), setItem: (key, value) => memory.set(key, value) };
  advance(item.circuit, item.run, 500);
  assert.deepEqual(importCircuit(exportCircuit(item.circuit)), item.circuit);
  saveCircuit(storage, item.circuit);
  const [saved, migrated] = readSaved(storage);
  assert.deepEqual(saved, item.circuit);
  assert.equal(new TransientRun().synchronize(saved).parts.get('C1').voltage, 0);
  assert.equal(migrated.version, 5);
  assert.equal(migrated.scope, null);
  assert.equal(migrated.components.find(component => component.type === 'capacitor').microfarads, 1000);
  assert.throws(() => importCircuit(JSON.stringify({ ...saved, scope: { ...saved.scope, ch2: 'absent' } })), /terminal/);
  erase(saved, 'junction', 'output');
  assert.equal(saved.scope.ch2, null);
});
