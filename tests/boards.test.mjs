import assert from 'node:assert/strict';
import test from 'node:test';
import { compileBoard } from '../lab-assets/boards.mjs';
import { emptyCircuit, exportCircuit, importCircuit, part, readSaved, saveCircuit, wire } from '../lab-assets/model.mjs';
import { layout } from '../lab-assets/schematic.mjs';
import { scopeMeasurements, scopeWindow } from '../lab-assets/scope.mjs';
import { templateCircuit } from '../lab-assets/templates.mjs';
import { TransientRun } from '../lab-assets/transient.mjs';

const near = (value, expected, tolerance = 1e-6) => assert.ok(Number.isFinite(value) && Math.abs(value - expected) <= tolerance, `${value} ≉ ${expected}`);
const board = circuit => circuit.components.find(component => component.id === 'MCU1');
const toggle = (circuit, closed) => { circuit.components.find(component => component.id === 'S1').closed = closed; };
const sketch = run => run.boardStates.get('MCU1').state;
const volts = (result, pin) => result.parts.get('MCU1').pins.get(pin);
const scope = (run, circuit) => scopeMeasurements(scopeWindow(run.scopeSamples, circuit.scope).points, 'ch1', true, true);
const step = (run, circuit, length = 100) => {
  const { result, advanced } = run.advance(circuit, length);
  assert.equal(advanced, true, JSON.stringify(result.warnings));
  return result;
};
const runTo = (run, circuit, elapsed) => {
  let result;
  while (run.elapsed < elapsed) result = step(run, circuit, Math.min(100, elapsed - run.elapsed));
  return result;
};
const add = (circuit, type) => {
  const component = part(circuit, type, 100, 100);
  circuit.components.push(component);
  return component;
};

test('Uno enable button drives real solved terminals and changing the sketch changes the period', () => {
  const circuit = templateCircuit('arduino-enabled-blink');
  for (const interval of [250, 500]) {
    board(circuit).sketch = board(circuit).sketch.replace('INTERVAL = 250', `INTERVAL = ${interval}`);
    toggle(circuit, false);
    const run = new TransientRun();
    const released = run.synchronize(circuit);
    near(volts(released, 'd2'), 5);
    near(volts(released, 'd9'), 0);
    toggle(circuit, true);
    near(volts(run.synchronize(circuit), 'd2'), 0);
    assert.equal(step(run, circuit, 5).parts.get('LED1').region, 'forward');
    runTo(run, circuit, 2100);
    const measured = scope(run, circuit);
    near(measured.period, interval / 500);
    near(measured.duty, 50);
    const high = run.scopeSamples.at(-1).ch1 > 4;
    if (!high) runTo(run, circuit, 2 * interval + 2005);
    toggle(circuit, false);
    const releaseAt = run.elapsed;
    const off = step(run, circuit, 5);
    near(volts(off, 'd2'), 5);
    near(volts(off, 'd9'), 0);
    assert.equal(off.parts.get('LED1').region, 'blocked');
    assert.ok(run.scopeSamples.some(point => point.time > releaseAt / 1000 && point.time <= (releaseAt + 5) / 1000 && point.ch1 === 0));
    assert.match(sketch(run).serial, /5 ms ON\n\d+ ms OFF\n/);
  }
});

test('removing the enable wire blocks the LED and replacing it restores the behavior', () => {
  const circuit = templateCircuit('arduino-enabled-blink');
  const lead = circuit.wires.find(item => [item.a, item.b].includes('MCU1:d2'));
  const run = new TransientRun();
  run.synchronize(circuit);
  circuit.wires = circuit.wires.filter(item => item !== lead);
  toggle(circuit, true);
  assert.equal(step(run, circuit).parts.get('LED1').region, 'blocked');
  assert.equal(sketch(run).serial, '');
  assert.ok(wire(circuit, lead.a, lead.b));
  assert.equal(step(run, circuit).parts.get('LED1').region, 'forward');
  board(circuit).powered = false;
  const off = run.synchronize(circuit);
  assert.equal(run.boardStates.size, 0);
  assert.equal(off.parts.get('LED1').region, 'blocked');
  board(circuit).powered = true;
  assert.equal(run.synchronize(circuit).parts.get('LED1').region, 'forward');
});

test('the analog examples read the divider and record PWM edges inside one lab tick', () => {
  for (const [slug, input, voltage, raw, frequency, pwm] of [
    ['arduino-adc-pwm', 'a0', 2.499875, 511, 490, 127],
    ['esp32-gpio-adc-pwm', 'io34', 1.649918, 2180, 1000, 136]
  ]) {
    const circuit = templateCircuit(slug);
    const run = new TransientRun();
    const initial = run.synchronize(circuit);
    near(volts(initial, input), voltage);
    near(initial.meter.value, voltage);
    if (input === 'io34') { near(volts(initial, 'io23'), 3.3); toggle(circuit, true); run.synchronize(circuit); }
    const result = step(run, circuit, 50);
    if (input === 'io34') near(volts(result, 'io23'), 0);
    assert.ok(sketch(run).serial.includes(`ADC = ${raw}`));
    const measured = scope(run, circuit);
    near(measured.frequency, frequency);
    near(measured.duty, pwm / 255 * 100);
    const divider = circuit.components.find(item => item.id === 'R3');
    divider.ohms *= 2;
    const loaded = step(run, circuit, 50);
    near(volts(loaded, input), voltage * 4 / 3, .001);
    assert.ok(scope(run, circuit).duty > measured.duty + 10);
  }
});

test('PWM endpoints stay at DC and quarter and half duty remain measurable on both boards', () => {
  for (const [type, number, pin] of [['uno', 9, 'd9'], ['esp32', 18, 'io18']]) {
    for (const duty of [0, 64, 128, 255]) {
      const circuit = templateCircuit(type === 'uno' ? 'arduino-adc-pwm' : 'esp32-gpio-adc-pwm');
      board(circuit).sketch = `void setup() { pinMode(${number}, OUTPUT); analogWrite(${number}, ${duty}); } void loop() {}`;
      const run = new TransientRun();
      run.synchronize(circuit);
      const result = step(run, circuit);
      if (duty === 0) near(volts(result, pin), 0);
      else if (duty === 255) assert.ok(volts(result, pin) > 3);
      else near(scope(run, circuit).duty, duty / 255 * 100);
    }
  }
});

test('floating inputs, invalid modes, overvoltage and conflicting output models have pin diagnostics', () => {
  const circuit = emptyCircuit('GPIO diagnostics');
  const esp = add(circuit, 'esp32');
  const ground = add(circuit, 'ground');
  wire(circuit, 'MCU1:g', `${ground.id}:g`);
  const run = new TransientRun();
  esp.sketch = 'void setup() { pinMode(34, OUTPUT); } void loop() {}';
  run.synchronize(circuit);
  assert.deepEqual(sketch(run).fault, { code: 'pin', line: 1, detail: '34' });
  esp.sketch = 'void setup() { pinMode(34, INPUT_PULLUP); } void loop() {}';
  run.synchronize(circuit);
  assert.equal(sketch(run).fault.code, 'pin');
  esp.sketch = 'void setup() {} void loop() { analogRead(34); }';
  run.synchronize(circuit);
  assert.equal(sketch(run).fault.code, 'floating');
  const battery = add(circuit, 'battery');
  wire(circuit, `${battery.id}:n`, 'MCU1:g');
  wire(circuit, `${battery.id}:p`, 'MCU1:io34');
  esp.sketch += '\n';
  let result = run.synchronize(circuit);
  assert.equal(sketch(run).fault.code, 'voltage');
  assert.ok(result.warnings.some(item => item.code === 'gpio-voltage' && item.id.includes('IO34')));
  esp.sketch = 'void setup() { pinMode(18, OUTPUT); digitalWrite(18, HIGH); pinMode(19, OUTPUT); } void loop() {}';
  wire(circuit, 'MCU1:io18', 'MCU1:io19');
  result = run.synchronize(circuit);
  assert.equal(result.warnings.filter(item => item.code === 'gpio-current').length, 2);
  wire(circuit, 'MCU1:io18', 'MCU1:g');
  result = run.synchronize(circuit);
  assert.ok(result.warnings.some(item => item.code === 'gpio-current' && item.id.includes('IO18')));
});

test('the runtime checks syntax and bounds, resumes delays, and keeps a bounded serial buffer', () => {
  const circuit = templateCircuit('arduino-enabled-blink');
  const item = board(circuit);
  assert.throws(() => compileBoard(item, 'void setup() {}\nvoid loop() {\n  pinMode(2, );\n}'), { code: 'syntax', line: 3 });
  assert.throws(() => compileBoard(item, 'void setup() {}\nvoid loop() { fetch(1); }'), { code: 'unsupported', line: 2 });
  assert.throws(() => compileBoard(item, 'x'.repeat(12001)), { code: 'size' });
  item.sketch = 'void setup() { pinMode(9, OUTPUT); } void loop() { while (true) {} }';
  const run = new TransientRun();
  run.synchronize(circuit);
  assert.equal(sketch(run).fault.code, 'budget');
  assert.equal(sketch(run).pins.size, 0);
  item.sketch = `int half(int value) { return value / 2; }
void setup() { pinMode(9, OUTPUT); Serial.begin(9600); }
void loop() {
  digitalWrite(9, HIGH);
  delay(half(250));
  digitalWrite(9, LOW);
  Serial.println(millis());
  delay(125);
}`;
  near(volts(run.synchronize(circuit), 'd9'), 4.788762);
  assert.equal(step(run, circuit, 124).parts.get('LED1').region, 'forward');
  assert.equal(step(run, circuit, 1).parts.get('LED1').region, 'blocked');
  assert.equal(sketch(run).serial, '125\n');
  item.sketch = 'void setup() { Serial.begin(9600); } void loop() { Serial.print("1234567890"); delay(1); }';
  run.synchronize(circuit);
  runTo(run, circuit, 2700);
  assert.equal(sketch(run).serial.length, 4096);
});

test('version 9 persists board power and applied code and opens version 8 circuits', () => {
  const circuit = templateCircuit('arduino-enabled-blink', 'id');
  const initial = layout(circuit).get('MCU1:d9');
  board(circuit).rotation = 90;
  assert.notEqual(layout(circuit).get('MCU1:d9').x, initial.x);
  board(circuit).sketch = board(circuit).sketch.replace('INTERVAL = 250', 'INTERVAL = 500');
  const restored = importCircuit(exportCircuit(circuit));
  assert.deepEqual(circuit, restored);
  assert.equal(restored.version, 10);
  const data = new Map();
  const storage = { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) };
  const legacy = { ...templateCircuit('power-supply-12v'), version: 8 };
  data.set('ecschema.circuits.v8', JSON.stringify([legacy]));
  assert.equal(readSaved(storage)[0].version, 10);
  saveCircuit(storage, circuit);
  assert.deepEqual(readSaved(storage)[0], restored);
  const run = new TransientRun();
  run.synchronize(restored);
  toggle(restored, true);
  runTo(run, restored, 2100);
  near(scope(run, restored).period, 1);
});
