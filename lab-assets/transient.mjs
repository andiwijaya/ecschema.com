import { solve } from './solver.mjs';

export const sampleMilliseconds = 50;
export const stepMilliseconds = 100;
const maxSubstepMilliseconds = 25;
const sampleLimit = 1500;
const gamma = 1 - Math.SQRT1_2;
const stageRatio = (1 - gamma) / gamma;

export class TransientRun {
  elapsed = 0;
  voltages = new Map();
  samples = [];

  synchronize(circuit, marker = null, restored = null) {
    const ids = circuit.components.filter(item => item.type === 'capacitor').map(item => item.id);
    this.voltages = new Map(ids.map(id => [id, this.voltages.get(id) ?? restored?.get(id) ?? 0]));
    const result = solve(circuit, null, { voltages: this.voltages });
    this.record(result, marker);
    return result;
  }

  advance(circuit, milliseconds) {
    const count = Math.ceil(milliseconds / maxSubstepMilliseconds);
    const dt = milliseconds / (count * 1000);
    let voltages = this.voltages;
    let result;
    for (let index = 0; index < count; index++) {
      // Two-stage, stiffly accurate SDIRK. The solver stamps C / (γ dt) for
      // each stage so the stored state and reported branch currents agree.
      const first = solve(circuit, null, { voltages, dt: gamma * dt });
      if (!this.valid(first)) return { result: first, advanced: false };
      const next = new Map([...voltages].map(([id, voltage]) => [id, voltage + stageRatio * (first.parts.get(id).voltage - voltage)]));
      result = solve(circuit, null, { voltages: next, dt: gamma * dt });
      if (!this.valid(result)) return { result, advanced: false };
      voltages = new Map([...voltages.keys()].map(id => [id, result.parts.get(id).voltage]));
    }
    this.voltages = voltages;
    this.elapsed += milliseconds;
    this.record(result);
    return { result, advanced: true };
  }

  valid(result) {
    return [...this.voltages.keys()].every(id => Number.isFinite(result.parts.get(id)?.voltage) && Number.isFinite(result.parts.get(id)?.current));
  }

  record(result, marker = null) {
    const values = new Map();
    for (const id of this.voltages.keys()) {
      const { voltage, current } = result.parts.get(id);
      if (Number.isFinite(voltage)) values.set(id, { voltage, current });
    }
    if (!values.size) return;
    const last = this.samples.at(-1);
    if (!marker && last?.time === this.elapsed && last.values.size === values.size
      && [...values].every(([id, reading]) => last.values.get(id)?.voltage === reading.voltage && last.values.get(id)?.current === reading.current)) return;
    this.samples.push({ time: this.elapsed, values, marker });
    if (this.samples.length > sampleLimit) this.samples.splice(0, this.samples.length - sampleLimit);
  }
}
