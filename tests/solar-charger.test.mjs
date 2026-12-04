import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { advanceSolarCharge, batteryOcv, initialSolarCharge, pvCurve, pvOperatingPoint, solveSolarOperatingPoint } from '../lab-assets/solar-charge.mjs';
import { importCircuit, exportCircuit, wire } from '../lab-assets/model.mjs';
import { solve } from '../lab-assets/solver.mjs';
import { solarSlug } from '../lab-assets/solar-template.mjs';
import { templateCircuit } from '../lab-assets/templates.mjs';
import { TransientRun } from '../lab-assets/transient.mjs';

const close = (actual, expected, tolerance = 1e-6) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} vs ${expected}`);
const bright = { irradiance: 1000 };
const dark = { irradiance: 0 };
const noLoad = Infinity;

test('the PV curve has a consistent open circuit, maximum-power point, and dark output', () => {
  const curve = pvCurve(1000);
  assert.deepEqual(pvOperatingPoint(curve, 0), { voltage: 7.2, current: 0 });
  const peak = pvOperatingPoint(curve, 3);
  close(peak.voltage, 6);
  close(peak.current, .5);
  assert.deepEqual(pvOperatingPoint(pvCurve(0), 0), { voltage: 0, current: 0 });
  for (let i = 0; i < 100; i++) assert.ok(batteryOcv((i + 1) / 100) > batteryOcv(i / 100));
});

test('power balance and low-current behavior agree with independent fixtures', () => {
  const initial = initialSolarCharge();
  const cc = solveSolarOperatingPoint(bright, initial, noLoad);
  assert.equal(cc.mode, 'cc');
  close(cc.voltage, 4.185);
  close(cc.batteryCurrent, .5);
  close(cc.inputPower, 2.325);
  close(cc.panelVoltage, 6.31661554144);
  const reduced = solveSolarOperatingPoint({ irradiance: 200 }, initial, noLoad);
  close(reduced.inputPower, .6);
  close(reduced.batteryCurrent, .1313463);
  const weak = advanceSolarCharge({ irradiance: 40 }, initial, noLoad, 5);
  assert.equal(weak.result.mode, 'limited');
  assert.ok(weak.result.batteryCurrent < .05);
  assert.equal(weak.state.full, false);
  for (const irradiance of [0, 15, 20, 40, 200, 1000]) {
    const operating = solveSolarOperatingPoint({ irradiance }, initial, 47);
    close(operating.outputPower, operating.voltage * (operating.batteryCurrent + operating.loadCurrent));
    close(operating.inputPower, operating.panelCurrent * operating.panelVoltage);
    assert.ok(operating.inputPower - operating.peakPower < 1e-9);
  }
});

test('CC and CV end at the analytic time and cut off exactly at full charge', () => {
  for (const step of [30, .25]) {
    let state = initialSolarCharge(), result, fullAt;
    while (!state.full) {
      const next = advanceSolarCharge(bright, state, noLoad, step);
      ({ state, result } = next);
      fullAt = next.events.find(item => item.kind === 'full')?.seconds ?? fullAt;
      assert.ok(state.seconds < 3500);
    }
    close(fullAt, 3363.54527, .02);
    assert.equal(state.soc, 1);
    assert.equal(result.outputCurrent, 0);
    assert.equal(result.panelCurrent, 0);
    assert.equal(result.voltage, 4.19);
    assert.equal(result.panelVoltage, 7.2);
    assert.equal(advanceSolarCharge(bright, state, noLoad, 20).events.length, 0);
  }
});

test('darkness blocks reverse current and load can discharge before a clean recharge', () => {
  const full = initialSolarCharge(1);
  const initial = solveSolarOperatingPoint(bright, full, 47);
  assert.equal(initial.outputCurrent, 0);
  close(initial.batteryCurrent, -.08877118644);
  close(initial.voltage, 4.17224576);
  const discharged = advanceSolarCharge(dark, full, 47, 4082);
  assert.equal(discharged.state.full, true);
  assert.ok(discharged.state.soc < .95);
  assert.equal(discharged.result.panelCurrent, 0);
  const restarted = advanceSolarCharge(bright, full, 47, 4082);
  close(restarted.events.find(event => event.kind === 'recharge').seconds, 4080.9907234, .001);
  assert.equal(restarted.state.full, false);
  assert.ok(restarted.result.batteryCurrent > 0);
  const limit = advanceSolarCharge(dark, initialSolarCharge(.1001), 47, 100);
  assert.equal(limit.state.soc, .1);
  assert.equal(limit.exhausted, true);
  assert.equal(advanceSolarCharge(bright, limit.state, noLoad, 1).exhausted, false);
});

test('the wired circuit shares readings with the probes and permits a unique series meter', () => {
  const circuit = templateCircuit(solarSlug, 'id');
  const run = new TransientRun();
  assert.equal(run.synchronize(circuit).solar.soc, .9);
  circuit.meter = { mode: 'voltage', port: 'v-ohm', red: 'BAT1:p', black: 'BAT1:n' };
  close(solve(circuit).meter.value, 4.185);
  circuit.meter = { mode: 'current', port: 'amp', red: '@battery-feed', black: 'BAT1:p' };
  assert.equal(solve(circuit).meter.status, 'indeterminate');
  circuit.wires = circuit.wires.filter(({ a, b }) => !(a === '@battery-feed' && b === 'BAT1:p'));
  close(solve(circuit).meter.value, .5);
  [circuit.meter.red, circuit.meter.black] = [circuit.meter.black, circuit.meter.red];
  close(solve(circuit).meter.value, -.5);
  circuit.meter.red = 'BAT1:n';
  assert(solve(circuit).warnings.some(({ code }) => code === 'solar-short'));
  assert.equal(run.advance(circuit, 50, { solarSpeed: 600 }).advanced, false);
  assert.equal(run.elapsed, 0);
  circuit.meter = null;
  wire(circuit, '@battery-feed', 'BAT1:p');
  assert.equal(run.advance(circuit, 50, { solarSpeed: 600 }).advanced, true);
  assert.equal(run.elapsed, 30_000);
  const restored = importCircuit(exportCircuit(circuit));
  assert.equal(restored.components.find(item => item.id === 'BAT1').initialSoc, .9);
  assert.equal(restored.components.find(item => item.id === 'PV1').irradiance, 1000);
  const reversed = templateCircuit(solarSlug, 'en');
  reversed.wires.find(({ a }) => a === 'PV1:p').a = 'PV1:n';
  reversed.wires.find(({ a, b }) => a === 'PV1:n' && b === '@panel-return').a = 'PV1:p';
  assert(solve(reversed).warnings.some(({ code }) => code === 'solar-polarity'));
  wire(circuit, 'BAT1:p', 'BAT1:n');
  assert(solve(circuit).warnings.some(({ code }) => code === 'solar-short'));
});

test('the solar article publishes localized metadata, media, a share button, and a deep link', () => {
  const deployment = new URL('../dist/', import.meta.url);
  for (const locale of ['id', 'en']) {
    const path = `${locale}/circuits/${solarSlug}/`;
    const html = readFileSync(new URL(path + 'index.html', deployment), 'utf8');
    assert.match(html, new RegExp(`<link rel="canonical" href="https://ecschema.com/${path}">`));
    assert.match(html, /hreflang="id"/);
    assert.match(html, /hreflang="en"/);
    assert.match(html, /data-share-solar/);
    assert(html.includes(`href="/${locale}/lab/?circuit=${solarSlug}" data-analytics-event="solar_charger_lab_open"`));
    assert.match(html, /"@type":"Article"/);
    const image = html.match(/property="og:image" content="https:\/\/ecschema\.com\/(.*?)"/)[1];
    assert.ok(readFileSync(new URL(image, deployment)).length > 10_000);
    assert(readFileSync(new URL('sitemap.xml', deployment), 'utf8').includes(path));
  }
});
