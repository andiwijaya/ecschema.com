import { createCircuitSolver, solve } from './solver.mjs';
import { nextSquareEdge } from './signals.mjs';

export const sampleMilliseconds = 50;
export const stepMilliseconds = 100;
const maxSubstepMilliseconds = 25;
const sampleLimit = 1500;
const scopeSampleLimit = 72000;
const samplesPerCycle = 64;
const gamma = 1 - Math.SQRT1_2;
const stageRatio = (1 - gamma) / gamma;

export class TransientRun {
  elapsed = 0;
  voltages = new Map();
  samples = [];
  scopeSamples = [];
  scopeKey = null;

  synchronize(circuit, marker = null, restored = null) {
    const ids = circuit.components.filter(item => item.type === 'capacitor').map(item => item.id);
    this.voltages = new Map(ids.map(id => [id, this.voltages.get(id) ?? restored?.get(id) ?? 0]));
    const time = this.elapsed / 1000;
    const result = solve(circuit, null, { voltages: this.voltages, time });
    const scope = circuit.scope;
    const key = scope ? JSON.stringify([
      scope.reference, scope.ch1, scope.ch2,
      circuit.components.map(({ id, type, signal, ohms, microfarads, closed, position }) => [id, type, signal, ohms, microfarads, closed, position]),
      circuit.wires.map(({ a, b }) => [a, b]),
      circuit.meter?.mode === 'current' ? circuit.meter : null
    ]) : null;
    if (key !== this.scopeKey) { this.scopeSamples = []; this.scopeKey = key; }
    if (scope) {
      const point = this.scopePoint(scope, result, time);
      const last = this.scopeSamples.at(-1);
      if (point.time !== last?.time || point.ch1 !== last.ch1 || point.ch2 !== last.ch2) this.scopeSamples.push(point);
    }
    this.record(result, marker);
    return result;
  }

  advance(circuit, milliseconds) {
    const solveAt = createCircuitSolver(circuit);
    const generators = circuit.components.filter(part => part.type === 'generator');
    const sourceValid = result => generators.every(part => Number.isFinite(result.parts.get(part.id)?.voltage));
    const fastest = Math.max(0, ...generators.map(part => part.signal.frequency));
    const maxStep = Math.min(maxSubstepMilliseconds / 1000, fastest ? 1 / (samplesPerCycle * fastest) : Infinity);
    const end = (this.elapsed + milliseconds) / 1000;
    let time = this.elapsed / 1000;
    let voltages = this.voltages;
    let result = solveAt({ voltages, time });
    if (!this.voltageValid(result) || !sourceValid(result)) return { result, advanced: false };
    const trace = [];
    const scope = circuit.scope;
    while (time < end - 1e-12) {
      const edge = Math.min(Infinity, ...generators.map(part => nextSquareEdge(part.signal, time)));
      const nextTime = Math.min(time + maxStep, edge, end);
      const beforeEdge = Math.abs(nextTime - edge) < 1e-12;
      const dt = nextTime - time;
      // Two-stage, stiffly accurate SDIRK. The solver stamps C / (γ dt) for
      // each stage so the stored state and reported branch currents agree.
      let next = voltages;
      if (voltages.size) {
        const first = solveAt({ voltages, dt: gamma * dt, time: time + gamma * dt });
        if (!this.voltageValid(first) || !sourceValid(first)) return { result: first, advanced: false };
        next = new Map([...voltages].map(([id, voltage]) => [id, voltage + stageRatio * (first.parts.get(id).voltage - voltage)]));
      }
      result = solveAt({ voltages: next, dt: gamma * dt, time: nextTime, beforeEdge });
      if (!this.voltageValid(result) || !sourceValid(result)) return { result, advanced: false };
      voltages = new Map([...voltages.keys()].map(id => [id, result.parts.get(id).voltage]));
      if (scope) trace.push(this.scopePoint(scope, result, nextTime));
      if (beforeEdge) {
        // Record both limits at the same time so an ideal edge is vertical
        // on the scope, while the capacitor uses its last solved voltage.
        result = solveAt({ voltages, time: nextTime });
        if (!this.voltageValid(result) || !sourceValid(result)) return { result, advanced: false };
        if (scope) trace.push(this.scopePoint(scope, result, nextTime));
      }
      time = nextTime;
    }
    this.voltages = voltages;
    this.elapsed += milliseconds;
    this.record(result);
    this.scopeSamples.push(...trace);
    if (this.scopeSamples.length > scopeSampleLimit + 2048) this.scopeSamples.splice(0, this.scopeSamples.length - scopeSampleLimit);
    return { result, advanced: true };
  }

  voltageValid(result) {
    return [...this.voltages.keys()].every(id => Number.isFinite(result.parts.get(id)?.voltage));
  }

  scopePoint(scope, result, time) {
    return { time, ch1: result.voltageBetween(scope.ch1, scope.reference), ch2: result.voltageBetween(scope.ch2, scope.reference) };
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
