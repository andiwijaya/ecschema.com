import assert from 'node:assert/strict';
import test from 'node:test';
import { emptyCircuit, erase, exportCircuit, importCircuit, part, readSaved, saveCircuit, wire } from '../lab-assets/model.mjs';
import { layout } from '../lab-assets/schematic.mjs';
import { scopeMeasurements, scopeWindow } from '../lab-assets/scope.mjs';
import { solve } from '../lab-assets/solver.mjs';
import { templateCircuit } from '../lab-assets/templates.mjs';
import { TransientRun } from '../lab-assets/transient.mjs';

const item = (circuit, id) => circuit.components.find(part => part.id === id);
const near = (value, target, tolerance = .00001) => assert.ok(Number.isFinite(value) && Math.abs(value - target) <= tolerance, `${value} ≉ ${target}`);
const reg = result => result.parts.get('VR1');

function add(circuit, type, values = {}) {
  const component = Object.assign(part(circuit, type, 100, 100), values);
  circuit.components.push(component);
  return component;
}

function runTo(circuit, run, time, tick = 50) {
  let result;
  while (run.elapsed < time) {
    const step = run.advance(circuit, Math.min(tick, time - run.elapsed));
    assert.ok(step.advanced, JSON.stringify(step.result.warnings));
    result = step.result;
  }
  return result;
}

function readScope(circuit, run, ch) {
  return scopeMeasurements(scopeWindow(run.scopeSamples, circuit.scope).points, ch, false, true);
}

function supply({ capacitance = 470, load = 470, vrms = 15, level = 17.15 } = {}) {
  const circuit = templateCircuit('power-supply-12v');
  item(circuit, 'C1').microfarads = capacitance;
  item(circuit, 'R2').ohms = load;
  item(circuit, 'FG1').signal.amplitude = 2 * Math.SQRT2 * vrms;
  circuit.scope.level = level;
  const run = new TransientRun();
  near(reg(run.synchronize(circuit)).voltage, 0);
  return { circuit, run };
}

test('the rectifiers reproduce polarity, peak and frequency from a shared physical diode model', () => {
  for (const [slug, frequency, expected] of [
    ['rectifier-half-wave', 50, (15 * Math.SQRT2 - .7) * 1000 / 1022.05],
    ['rectifier-full-wave', 100, (15 * Math.SQRT2 - 1.4) * 1000 / 1022.1]
  ]) {
    const circuit = templateCircuit(slug);
    const run = new TransientRun();
    run.synchronize(circuit);
    runTo(circuit, run, 250);
    const measured = readScope(circuit, run, 'ch1');
    near(measured.frequency, frequency, .05);
    near(measured.max, expected);
    near(measured.min, 0);
  }
  const bridge = templateCircuit('rectifier-full-wave');
  const conducting = time => [...solve(bridge, null, { time }).parts].filter(([key, result]) => key.startsWith('D') && result.region === 'forward').map(([key]) => key);
  assert.deepEqual(conducting(.005), ['D1', 'D4']);
  assert.deepEqual(conducting(.015), ['D2', 'D3']);
  for (const wire of bridge.wires) for (const end of ['a', 'b']) {
    if (wire[end] === 'FG1:p') wire[end] = 'FG1:n';
    else if (wire[end] === 'FG1:n') wire[end] = 'FG1:p';
  }
  assert.deepEqual(conducting(.005), ['D2', 'D3']);
  const reversed = solve(bridge, null, { time: .005 });
  near(reversed.voltageBetween('@dc-positive', '@dc-negative'), 19.3848);
});

test('steady supply ripple, extrema, charging and twice the capacitance match the model', () => {
  const baseline = supply();
  const { circuit, run } = baseline;
  runTo(circuit, run, 40);
  assert.ok(readScope(circuit, run, 'ch1').min < 17);
  const result = runTo(circuit, run, 600);
  const reading = readScope(circuit, run, 'ch1');
  near(reading.min, 16.97, .05);
  near(reading.max, 17.35, .05);
  near(reading.vpp, .38, .05);
  near(reading.frequency, 100, 1);
  const preceding = scopeMeasurements(run.scopeSamples.filter(p => p.time >= .56 && p.time <= .58), 'ch1', false, true);
  near(preceding.min, reading.min, .02);
  near(preceding.max, reading.max, .02);
  const output = readScope(circuit, run, 'ch2');
  near(output.min, 12, .05);
  near(output.max, 12, .05);
  assert.equal(output.vpp, 0);
  assert.equal(reg(result).region, 'regulation');
  near(reg(result).current, result.parts.get('R2').current);
  near(reg(result).power, (reg(result).supply - reg(result).voltage) * reg(result).current);
  const outWire = circuit.wires.find(w => w.a === 'VR1:out');
  const inputWire = circuit.wires.find(w => w.b === 'VR1:high');
  near(result.wireCurrents.get(outWire.id), reg(result).current);
  near(result.wireCurrents.get(inputWire.id), reg(result).current);

  const filtered = supply({ capacitance: 940 });
  runTo(filtered.circuit, filtered.run, 600);
  const larger = readScope(filtered.circuit, filtered.run, 'ch1');
  near(larger.vpp, .19, .05);
  near(larger.vpp / reading.vpp, .5, .06);
});

test('halving the substep preserves ripple and heavier load and lower line reveal dropout', () => {
  const fine = supply();
  runTo(fine.circuit, fine.run, 600, .15625);
  const refined = readScope(fine.circuit, fine.run, 'ch1');
  near(refined.vpp, .38, .02);
  near(refined.max, 17.35, .02);
  const heavy = supply({ load: 150, level: 14.2 });
  const modes = new Set();
  runTo(heavy.circuit, heavy.run, 570);
  for (let i = 0; i < 32; i++) modes.add(reg(runTo(heavy.circuit, heavy.run, heavy.run.elapsed + 1)).region);
  assert.deepEqual([...modes].sort(), ['dropout', 'regulation']);
  const ext = readScope(heavy.circuit, heavy.run, 'ch2');
  near(ext.min, 11.69, .10);
  near(ext.max, 11.99, .10);
  const lowered = supply({ vrms: 12, level: 13.2 });
  const result = runTo(lowered.circuit, lowered.run, 600);
  assert.equal(reg(result).region, 'dropout');
  const low = readScope(lowered.circuit, lowered.run, 'ch2');
  near(low.min, 11.04, .10);
  near(low.max, 11.39, .10);
});

function dcFixture() {
  const circuit = emptyCircuit('Regulator with DC input');
  const source = add(circuit, 'generator'), ground = add(circuit, 'ground'), regulator = add(circuit, 'regulator'), load = add(circuit, 'resistor', { ohms: 470 });
  wire(circuit, 'FG1:n', 'G1:g');
  wire(circuit, 'VR1:low', 'G1:g');
  wire(circuit, 'VR1:high', 'FG1:p');
  wire(circuit, 'VR1:out', 'R1:a');
  wire(circuit, 'R1:b', 'G1:g');
  return { circuit, source, ground, regulator, load };
}

test('the regulator distinguishes supply, dropout, current limit, shorts and reverse current', () => {
  const { circuit, source, load } = dcFixture();
  for (const [vin, region, target] of [[16, 'regulation', 12], [14, 'regulation', 12], [13, 'dropout', 11], [2, 'low-input', 0]]) {
    source.signal.offset = vin;
    const result = reg(solve(circuit));
    assert.equal(result.region, region);
    near(result.voltage, target, .01);
  }
  source.signal.offset = 18;
  load.ohms = 100;
  const limited = solve(circuit);
  assert.equal(reg(limited).region, 'current-limit');
  near(reg(limited).voltage, 10);
  near(reg(limited).current, .1);
  near(limited.parts.get('FG1').current, -.1);
  wire(circuit, 'VR1:out', 'G1:g');
  const shorted = reg(solve(circuit));
  assert.equal(shorted.region, 'current-limit');
  near(shorted.voltage, 0);
  near(shorted.current, .1);
  circuit.wires.pop();
  source.signal.offset = -5;
  assert.equal(reg(solve(circuit)).region, 'unpowered');
  near(reg(solve(circuit)).current, 0);
  source.signal.offset = 18;
  const extra = add(circuit, 'generator');
  extra.signal.offset = 14;
  wire(circuit, 'FG2:n', 'G1:g'); wire(circuit, 'FG2:p', 'VR1:out');
  const driven = solve(circuit);
  assert.equal(reg(driven).region, 'reverse-blocked');
  near(reg(driven).voltage, 14);
  near(reg(driven).current, 0);
  const supplyWire = circuit.wires.find(w => w.a === 'VR1:high');
  erase(circuit, 'wire', supplyWire.id);
  assert.equal(reg(solve(circuit)).region, 'unpowered');
});

function rising(points, channel, level) {
  const edges = [];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    if (a[channel] < level && b[channel] >= level) edges.push(a.time + (b.time - a.time) * (level - a[channel]) / (b[channel] - a[channel]));
  }
  return edges;
}

test('amplifiers reproduce gain, crossing phase, loaded feedback and recovery after clipping', () => {
  for (const [slug, gain, delay] of [['opamp-inverting', 2, .05], ['opamp-non-inverting', 3, 0]]) {
    const circuit = templateCircuit(slug);
    const run = new TransientRun();
    run.synchronize(circuit);
    runTo(circuit, run, 600);
    const source = readScope(circuit, run, 'ch1'), output = readScope(circuit, run, 'ch2');
    near(output.vpp / source.vpp, gain, .02);
    const points = scopeWindow(run.scopeSamples, circuit.scope).points;
    const phase = rising(points, 'ch1', 6).at(-1);
    const nearest = Math.min(...rising(points, 'ch2', 6).map(edge => Math.abs(edge - phase)));
    near(nearest, delay, .0014);
    item(circuit, 'R4').ohms = 40000;
    run.synchronize(circuit);
    runTo(circuit, run, 1200);
    near(readScope(circuit, run, 'ch2').vpp, gain + 2, .03);
    item(circuit, 'R4').ohms = 20000;
    item(circuit, 'FG1').signal.amplitude = 6;
    run.synchronize(circuit);
    runTo(circuit, run, 1800);
    const clipped = readScope(circuit, run, 'ch2');
    near(clipped.min, 0, .05);
    near(clipped.max, 12, .05);
    item(circuit, 'FG1').signal.amplitude = 1;
    run.synchronize(circuit);
    runTo(circuit, run, 2400);
    near(readScope(circuit, run, 'ch2').vpp, gain, .02);
    const input = circuit.wires.find(w => w.b === 'U2:plus');
    erase(circuit, 'wire', input.id);
    assert.equal(solve(circuit).parts.get('U2').region, 'undefined-input');
  }
});

test('new source and regulator settings persist while version 7 workbenches migrate', () => {
  const circuit = templateCircuit('power-supply-12v');
  const before = layout(circuit).get('VR1:high');
  item(circuit, 'VR1').rotation = 90;
  assert.notEqual(layout(circuit).get('VR1:high').x, before.x);
  const data = exportCircuit(circuit);
  assert.equal(JSON.parse(data).version, 10);
  assert.deepEqual(importCircuit(data), circuit);
  const legacy = { ...templateCircuit('555-enabled-blink'), version: 7 };
  const memory = new Map([['ecschema.circuits.v7', JSON.stringify([legacy])]]);
  const storage = { getItem: key => memory.get(key), setItem: (key, value) => memory.set(key, value) };
  saveCircuit(storage, circuit);
  const [saved, migrated] = readSaved(storage);
  assert.deepEqual(saved.scope, circuit.scope);
  assert.deepEqual(migrated.components, legacy.components);
  assert.equal(migrated.version, 10);
  erase(circuit, 'component', 'VR1');
  assert.ok(circuit.wires.every(w => [w.a, w.b].every(pin => !pin.startsWith('VR1:'))));
});
