import assert from 'node:assert/strict';
import test from 'node:test';
import { emptyCircuit, exportCircuit, importCircuit, part, wire } from '../lab-assets/model.mjs';
import { scopeInputCrossings, scopeMeasurements, scopeWindow } from '../lab-assets/scope.mjs';
import { layout } from '../lab-assets/schematic.mjs';
import { solve } from '../lab-assets/solver.mjs';
import { templateCircuit } from '../lab-assets/templates.mjs';
import { TransientRun } from '../lab-assets/transient.mjs';

const get = (circuit, id) => circuit.components.find(item => item.id === id);
const near = (value, expected, tolerance) =>
  assert.ok(Number.isFinite(value) && Math.abs(value - expected) <= tolerance, `${value} ≉ ${expected}`);
const add = (circuit, type, settings = {}) => {
  const item = part(circuit, type, 100, 100);
  Object.assign(item, settings);
  circuit.components.push(item);
  return item.id;
};
const advance = (run, circuit, ms, maxSubstepSeconds) => {
  const step = run.advance(circuit, ms, { maxSubstepSeconds });
  assert.equal(step.advanced, true, JSON.stringify(step.result.warnings));
  return step.result;
};
const cycles = (points, channel) => points.flatMap((point, i) => {
  const previous = points[i - 1];
  if (!previous || previous[channel] >= 2.5 || point[channel] < 2.5) return [];
  return [previous.time + (point.time - previous.time) * (2.5 - previous[channel]) / (point[channel] - previous[channel])];
});

test('both collector histories sustain ten complete oscillator cycles at two substeps', () => {
  for (const [c1, c2, target, duty] of [[10, 10, .495, [48.2, 48.2]], [20, 10, .74, [31, 65.7]], [20, 20, .99, [48.3, 48.3]]]) {
    const results = [];
    for (const substep of [.0025, .00125]) {
      const circuit = templateCircuit('bjt-astable');
      get(circuit, 'C1').microfarads = c1;
      get(circuit, 'C2').microfarads = c2;
      const run = new TransientRun();
      const initial = run.synchronize(circuit);
      near(initial.parts.get('C1').voltage, 0, 1e-9);
      near(initial.parts.get('C2').voltage, 0, 1e-9);
      const before = advance(run, circuit, 100, substep);
      get(circuit, 'S1').closed = false;
      const after = run.synchronize(circuit);
      for (const id of ['C1', 'C2']) near(after.parts.get(id).voltage, before.parts.get(id).voltage, 1e-7);
      const observed = new Set();
      while (run.elapsed < 13500) {
        const result = advance(run, circuit, 100, substep);
        const on = ['LED1', 'LED2'].filter(id => result.parts.get(id).region === 'forward');
        if (on.length === 1) observed.add(on[0]);
      }
      assert.deepEqual([...observed].sort(), ['LED1', 'LED2']);
      const points = run.scopeSamples.filter(point => point.time > 1);
      const readings = ['ch1', 'ch2'].map((channel, ix) => {
        const edges = cycles(points, channel);
        assert.ok(edges.length >= 11);
        for (let i = 1; i < edges.length; i++) near(edges[i] - edges[i - 1], target, target * .02);
        const reading = scopeMeasurements(points, channel, true, true);
        near(reading.period, target, target * .02);
        near(reading.duty, duty[ix], 1);
        near(reading.min, .20, .02);
        near(reading.max, 5, .04);
        return reading;
      });
      results.push(readings);
    }
    for (const [i, result] of results[0].entries()) {
      near(result.period, results[1][i].period, result.period * .02);
      near(result.duty, results[1][i].duty, 2);
    }
  }
});

test('the base excursion, clamp, missing link and repeated startup arise from the oscillator circuit', () => {
  const circuit = templateCircuit('bjt-astable');
  const start = () => {
    const run = new TransientRun();
    get(circuit, 'S1').closed = true;
    run.synchronize(circuit);
    advance(run, circuit, 100);
    get(circuit, 'S1').closed = false;
    run.synchronize(circuit);
    for (let i = 0; i < 24; i++) advance(run, circuit, 100);
    return run;
  };
  const first = start();
  const second = start();
  assert.deepEqual(first.scopeSamples, second.scopeSamples);
  assert.ok(cycles(first.scopeSamples, 'ch1').length >= 4);
  const link = circuit.wires.find(item => item.a === 'C1:b' || item.b === 'C1:b');
  circuit.wires = circuit.wires.filter(item => item !== link);
  const broken = start();
  assert.equal(cycles(broken.scopeSamples.filter(point => point.time > 1), 'ch1').length, 0);
  assert.equal(wire(circuit, link.a, link.b), true);
  circuit.scope.ch2 = 'Q2:b';
  const base = start().scopeSamples.filter(point => point.time > .6).map(point => point.ch2);
  assert.ok(Math.min(...base) > -4.4 && Math.min(...base) < -3.8);
  near(Math.max(...base), .70, .02);
  const held = new TransientRun();
  get(circuit, 'S1').closed = true;
  held.synchronize(circuit);
  for (let i = 0; i < 16; i++) advance(held, circuit, 100);
  assert.equal(cycles(held.scopeSamples.filter(point => point.time > .3), 'ch1').length, 0);
});

test('Zener current and power depend on polarity, load and reverse knee', () => {
  const circuit = emptyCircuit('Zener fixture');
  const battery = add(circuit, 'battery', { volts: 10 }), g = add(circuit, 'ground');
  const resistor = add(circuit, 'resistor', { ohms: 980 });
  const zener = add(circuit, 'zener');
  for (const [a, b] of [[`${battery}:p`, `${resistor}:a`], [`${resistor}:b`, `${zener}:k`], [`${zener}:a`, `${g}:g`], [`${battery}:n`, `${g}:g`]]) wire(circuit, a, b);
  const reverse = solve(circuit).parts.get(zener);
  assert.equal(reverse.region, 'breakdown');
  near(reverse.voltage, -5.1, 1e-6);
  near(reverse.current, -.005, 1e-8);
  get(circuit, battery).volts = 4;
  assert.equal(solve(circuit).parts.get(zener).region, 'blocked');
  for (const item of circuit.wires) for (const end of ['a', 'b']) {
    if (item[end] === `${zener}:a`) item[end] = `${zener}:k`;
    else if (item[end] === `${zener}:k`) item[end] = `${zener}:a`;
  }
  near(solve(circuit).parts.get(zener).voltage, .7, .002);
  get(circuit, resistor).ohms = 100;
  get(circuit, battery).volts = 24;
  assert.ok(solve(circuit).warnings.some(item => item.code === 'overcurrent'));
  const regulated = templateCircuit('bjt-zener-regulator');
  get(regulated, 'B1').volts = 24;
  get(regulated, 'ZD1').zenerVolts = 15;
  get(regulated, 'R1').ohms = 200;
  assert.ok(solve(regulated).warnings.some(item => item.code === 'zener-power' && item.id === 'ZD1'));
});

test('the discrete regulator and LED current source show both regulation and loss of headroom', () => {
  const current = templateCircuit('bjt-constant-current');
  near(solve(current).parts.get('LED1').current, .004607, 1e-5);
  get(current, 'B1').volts = 5;
  near(solve(current).parts.get('LED1').current, .00461, .0002);
  get(current, 'B1').volts = 3;
  assert.ok(solve(current).parts.get('LED1').current < .0035);
  const voltage = templateCircuit('bjt-zener-regulator');
  near(solve(voltage).probe, 4.402, .005);
  get(voltage, 'R2').ohms = 100;
  near(solve(voltage).probe, 4.38, .05);
  get(voltage, 'B1').volts = 4.8;
  const dropout = solve(voltage);
  assert.ok(dropout.probe < 4 && dropout.probe > 3.5);
  assert.equal(dropout.parts.get('ZD1').region, 'blocked');
});

test('the common-emitter amplifier inverts and the follower preserves a loaded signal', () => {
  for (const slug of ['bjt-common-emitter', 'bjt-emitter-follower']) {
    const circuit = templateCircuit(slug);
    const run = new TransientRun();
    run.synchronize(circuit);
    for (let i = 0; i < 22; i++) advance(run, circuit, 100);
    const output = scopeWindow(run.scopeSamples, circuit.scope).points;
    const ch1 = scopeMeasurements(output, 'ch1', true, true), ch2 = scopeMeasurements(output, 'ch2', true, true);
    if (slug === 'bjt-common-emitter') {
      near(ch1.vpp / ch2.vpp, 4.65, .03);
      const top = output.reduce((a, b) => b.ch1 > a.ch1 ? b : a);
      near(top.ch2, ch2.min, .001);
      get(circuit, 'FG1').signal.amplitude = 2;
      run.synchronize(circuit);
      for (let i = 0; i < 20; i++) advance(run, circuit, 100);
      const tail = run.scopeSamples.slice(-150);
      assert.ok(Math.max(...tail.map(point => point.ch1)) > 8.99);
    } else {
      near(ch2.vpp, .9694, .002);
      get(circuit, 'T1').position = 'charge';
      run.synchronize(circuit);
      for (let i = 0; i < 7; i++) advance(run, circuit, 100);
      near(scopeMeasurements(scopeWindow(run.scopeSamples, circuit.scope).points, 'ch2').vpp, 330 / 1330, .001);
    }
  }
});

test('the switch and open collector produce circuit levels that depend on actual wiring', () => {
  const led = templateCircuit('mosfet-led-switch');
  get(led, 'S1').closed = false;
  assert.equal(solve(led).parts.get('LED1').region, 'blocked');
  get(led, 'S1').closed = true;
  assert.equal(solve(led).parts.get('LED1').region, 'forward');
  const circuit = templateCircuit('bjt-level-shifter');
  const run = new TransientRun();
  let result = run.synchronize(circuit);
  near(result.voltageBetween('@collector-q1', 'G1:g'), .2, .002);
  result = advance(run, circuit, 150);
  near(result.voltageBetween('@collector-q1', 'G1:g'), 3.3, 1e-5);
  circuit.wires = circuit.wires.filter(item => item.a !== 'R2:a' && item.b !== 'R2:a');
  result = run.synchronize(circuit);
  assert.ok(result.voltageBetween('@collector-q1', 'G1:g') < 1);
});

test('NOT, NAND, and NOR truth tables and latch retention use solved discrete transistor networks', () => {
  const gates = templateCircuit('bjt-discrete-logic');
  for (const a of [false, true]) for (const b of [false, true]) {
    get(gates, 'S1').closed = a;
    get(gates, 'S2').closed = b;
    const result = solve(gates);
    for (const [output, high] of [['NOT', !a], ['NAND', !(a && b)], ['NOR', !(a || b)]]) {
      const value = result.voltageBetween(`@${output}`, 'G1:g');
      assert.ok(high ? value > 4.8 : value < .5);
    }
  }
  get(gates, 'S1').closed = false;
  get(gates, 'S2').closed = false;
  const load = add(gates, 'resistor', { ohms: 10000 });
  wire(gates, `${load}:a`, '@NAND');
  wire(gates, `${load}:b`, 'G1:g');
  near(solve(gates).voltageBetween('@NAND', 'G1:g'), 5 * 10000 / 12200, .01);
  const latch = templateCircuit('bjt-latch'), run = new TransientRun();
  for (const [reset, set, lit] of [[true, false, 'LED2'], [false, true, 'LED1'], [false, false, 'LED1'], [true, false, 'LED2'], [false, false, 'LED2']]) {
    get(latch, 'S1').closed = reset;
    get(latch, 'S2').closed = set;
    run.synchronize(latch);
    const result = advance(run, latch, 100);
    assert.deepEqual(['LED1', 'LED2'].filter(id => result.parts.get(id).region === 'forward'), [lit]);
  }
});

test('the Schmitt circuit measures distinct input thresholds from both scope channels', () => {
  const circuit = templateCircuit('bjt-schmitt-trigger'), run = new TransientRun();
  run.synchronize(circuit);
  for (let i = 0; i < 22; i++) advance(run, circuit, 100);
  const points = scopeWindow(run.scopeSamples, circuit.scope).points;
  const { rising, falling, width } = scopeInputCrossings(points, 2.92);
  near(rising, 1.32, .025);
  near(falling, .88, .025);
  near(width, .44, .035);
});

test('version 10 stores adjustable DC and Zener, and version 9 keeps boards and 12 V defaults', () => {
  const circuit = templateCircuit('bjt-zener-regulator');
  get(circuit, 'ZD1').zenerVolts = 4.7;
  get(circuit, 'B1').volts = 8;
  const before = layout(circuit).get('ZD1:k');
  get(circuit, 'ZD1').rotation = 180;
  assert.notEqual(layout(circuit).get('ZD1:k').y, before.y);
  assert.deepEqual(importCircuit(exportCircuit(circuit)), circuit);
  get(circuit, 'B1').volts = -1;
  assert.throws(() => exportCircuit(circuit), /voltage/);
  const legacy = templateCircuit('arduino-enabled-blink');
  add(legacy, 'battery');
  legacy.version = 9;
  delete get(legacy, 'B1').volts;
  const migrated = importCircuit(JSON.stringify(legacy));
  assert.equal(migrated.version, 10);
  assert.equal(get(migrated, 'B1').volts, 12);
  assert.equal(get(migrated, 'MCU1').sketch, get(legacy, 'MCU1').sketch);
});
