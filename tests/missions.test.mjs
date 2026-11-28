import assert from 'node:assert/strict';
import test from 'node:test';
import { meterPort, wire } from '../lab-assets/model.mjs';
import { solve } from '../lab-assets/solver.mjs';
import { assessDiagnosis, captureEvidence, missionCircuit, missionDefect, missionReview, missions, newMission, openMission, replaceComponent, saveMission, verifyRepair } from '../lab-assets/missions.mjs';

const definition = id => missions.find(item => item.id === id);
const start = (id, variant = 0) => newMission(definition(id), variant);
const circuit = session => missionCircuit(session, 'id');
const read = session => solve(circuit(session), missionDefect(session));
const near = (actual, expected) => assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) <= Math.max(Math.abs(expected) * 1e-6, 1e-9), `${actual} vs ${expected}`);

function meter(session, mode, red, black, port = meterPort(mode)) {
  session.meter = { mode, port, red, black };
  return read(session).meter;
}

function record(session, mode, red, black) {
  const result = meter(session, mode, red, black);
  const index = captureEvidence(session, result);
  assert.notEqual(index, null);
  return session.evidence[index].id;
}

const answer = (session, component, kind, ...evidence) => assessDiagnosis(session, { component, kind, evidence });

test('recording a reading again reuses a restored V3 evidence row', () => {
  const trial = start('series');
  const id = record(trial, 'voltage', 'R1:a', 'R1:b');
  delete trial.isolated;
  assert.ok(!Object.hasOwn(trial.evidence[0], 'isolated'));
  const items = new Map();
  const storage = { getItem: key => items.get(key), setItem: (key, value) => items.set(key, value) };
  saveMission(storage, trial);
  const { session } = openMission(storage, definition('series'));
  assert.equal(record(session, 'voltage', 'R1:a', 'R1:b'), id);
  assert.equal(session.evidence.length, 1);
});

function verify(session, component) {
  assert.equal(replaceComponent(session, component), 'replaced');
  session.power = true;
  session.feedOpen = false;
  session.meter = null;
  assert.equal(verifyRepair(session, circuit(session)), 'complete');
  assert.equal(session.complete, true);
  for (const [name, expected] of Object.entries(definition(session.id).checks)) near(missionReview(session, 'id').after[name], expected);
}

test('open resistor interrupts current, keeps visible nominal labels, and accepts OL without supply', () => {
  const trial = start('series');
  const schematic = circuit(trial);
  const faulty = solve(schematic, missionDefect(trial));
  near(faulty.parts.get('R1').current, 0);
  near(faulty.parts.get('R1').voltage, 12);
  near(solve(schematic).parts.get('R1').current, .004);
  assert.equal(schematic.components.find(part => part.id === 'R1').ohms, 1000);
  trial.power = false;
  const evidence = record(trial, 'resistance', 'R1:a', 'R1:b');
  assert.equal(trial.evidence[0].status, 'open');
  assert.equal(answer(trial, 'R1', 'resistor-open', evidence), 'diagnosed');
  verify(trial, 'R1');
});

test('equally sized voltage at the wrong test point cannot prove a fault', () => {
  const trial = start('series');
  const wrongPoint = record(trial, 'voltage', 'B1:p', 'B1:n');
  assert.equal(trial.evidence[0].value, 12);
  assert.equal(answer(trial, 'R1', 'resistor-open', wrongPoint), 'moreEvidence');
  const reversed = record(trial, 'voltage', 'R1:b', 'R1:a');
  assert.equal(trial.evidence[1].value, -12);
  assert.equal(answer(trial, 'R2', 'resistor-open', reversed), 'wrongDiagnosis');
  assert.equal(answer(trial, 'R1', 'resistor-open', reversed), 'diagnosed');
  assert.equal(replaceComponent(trial, 'R2'), 'wrongRepair');
  assert.equal(verifyRepair(trial, circuit(trial)), 'repairFirst');
  verify(trial, 'R1');
});

test('switch contact stays physically open until replacement and needs proof in the commanded-closed state', () => {
  const trial = start('switch');
  near(read(trial).parts.get('B1').current, 0);
  assert.equal(circuit(trial).components.find(part => part.id === 'S1').closed, true);
  trial.power = false;
  trial.switchClosed = false;
  const normallyOpen = record(trial, 'continuity', 'S1:a', 'S1:b');
  assert.equal(answer(trial, 'S1', 'switch-open', normallyOpen), 'moreEvidence');
  trial.switchClosed = true;
  const stuck = record(trial, 'continuity', 'S1:a', 'S1:b');
  assert.equal(answer(trial, 'S1', 'switch-open', stuck), 'diagnosed');
  verify(trial, 'S1');
  trial.switchClosed = false;
  near(read(trial).parts.get('B1').current, 0);
  trial.switchClosed = true;
  near(read(trial).parts.get('B1').current, -.012);
});

test('resistor drift accepts passive resistance or the combination of voltage and series current', () => {
  const trial = start('resistance');
  assert.equal(captureEvidence(trial, meter(trial, 'resistance', 'R1:a', 'R1:b')), null);
  const voltage = record(trial, 'voltage', 'R1:a', 'R1:b');
  assert.equal(answer(trial, 'R1', 'resistor-drift', voltage), 'moreEvidence');
  trial.feedOpen = true;
  const current = record(trial, 'current', '@top-left', 'R1:a');
  near(trial.evidence[1].value, .006);
  assert.equal(answer(trial, 'R1', 'resistor-drift', voltage, current), 'diagnosed');
  verify(trial, 'R1');
  const passive = start('resistance');
  passive.power = false;
  const resistance = record(passive, 'resistance', 'R1:a', 'R1:b');
  near(passive.evidence[0].value, 2000);
  assert.equal(answer(passive, 'R1', 'resistor-drift', resistance), 'diagnosed');
  verify(passive, 'R1');
});

for (const [variant, component, kind, current, resistance] of [
  [0, 'R1', 'resistor-open', 0, 1000], [1, 'R2', 'resistor-short', .012, 0]
]) {
  test(`divider ${kind} shares the 0 V symptom and can be proved by either independent route`, () => {
    const trial = start('divider', variant);
    const midpoint = record(trial, 'voltage', '@midpoint', 'G1:g');
    near(trial.evidence[0].value, 0);
    assert.equal(answer(trial, component, kind, midpoint), 'moreEvidence');
    trial.feedOpen = true;
    const series = record(trial, 'current', '@top-left', 'R1:a');
    near(trial.evidence[1].value, current);
    assert.equal(answer(trial, component, kind, series), 'diagnosed');
    verify(trial, component);
    const passive = start('divider', variant);
    passive.power = false;
    const resistanceId = record(passive, 'resistance', 'R2:b', 'R2:a');
    near(passive.evidence[0].value, resistance);
    assert.equal(answer(passive, component, kind, resistanceId), 'diagnosed');
    verify(passive, component);
  });
}

test('verification refuses an open feed, live ammeter or bypass even after a valid diagnosis', () => {
  const trial = start('divider', 1);
  trial.feedOpen = true;
  const evidence = record(trial, 'current', '@top-left', 'R1:a');
  assert.equal(answer(trial, 'R2', 'resistor-short', evidence), 'diagnosed');
  assert.equal(verifyRepair(trial, circuit(trial)), 'repairFirst');
  assert.equal(replaceComponent(trial, 'R2'), 'replaced');
  assert.equal(verifyRepair(trial, circuit(trial)), 'restoreSetup');
  trial.feedOpen = false;
  assert.equal(verifyRepair(trial, circuit(trial)), 'restoreSetup');
  trial.meter = null;
  trial.power = false;
  assert.equal(verifyRepair(trial, circuit(trial)), 'restoreSetup');
  trial.power = true;
  const bypass = circuit(trial);
  wire(bypass, 'R1:a', 'R1:b');
  assert.equal(verifyRepair(trial, bypass), 'restoreSetup');
  assert.equal(verifyRepair(trial, circuit(trial)), 'complete');
});

test('invalid DMM readings never enter evidence and repeated measurements keep the same entry', () => {
  const trial = start('divider', 0);
  assert.equal(captureEvidence(trial, meter(trial, 'current', 'B1:p', 'B1:n', 'v-ohm')), null);
  assert.equal(captureEvidence(trial, meter(trial, 'current', 'B1:p', 'B1:n')), null);
  const observation = record(trial, 'voltage', '@midpoint', 'G1:g');
  assert.equal(record(trial, 'voltage', '@midpoint', 'G1:g'), observation);
  assert.equal(trial.evidence.length, 1);
  assert.throws(() => solve(circuit(trial), { component: 'B1', kind: 'resistor-open' }), /fault/);
});

test('reload restores the selected variant, wiring, measurement and verified progress independently of lab saves', () => {
  const trial = start('divider', 1);
  trial.feedOpen = true;
  trial.hints = 1;
  const id = record(trial, 'current', '@top-left', 'R1:a');
  assert.equal(answer(trial, 'R2', 'resistor-short', id), 'diagnosed');
  const entries = new Map([['ecschema.circuits.v2', '[]']]);
  const storage = { getItem: key => entries.get(key), setItem: (key, value) => entries.set(key, value) };
  saveMission(storage, trial);
  const fromDisk = openMission(storage, definition('divider')).session;
  assert.deepEqual(fromDisk, trial);
  assert.equal(missionDefect(fromDisk).kind, 'resistor-short');
  verify(fromDisk, 'R2');
  saveMission(storage, fromDisk);
  assert.equal(openMission(storage, definition('divider')).session.complete, true);
  saveMission(storage, start('divider', fromDisk.variant));
  assert.equal(openMission(storage, definition('divider')).completed, true);
  assert.equal(openMission(storage, definition('divider')).session.variant, 1);
  assert.equal(entries.get('ecschema.circuits.v2'), '[]');
});
