import { createCircuitSolver } from './solver.mjs';
import { nextSquareEdge } from './signals.mjs';
import { magneticTypes, relayTransitions } from './magnetic.mjs';
import { initialTimer, timerTransitions } from './integrated.mjs';
import { copyBoards, nextBoardEvents, reconcileBoards, runBoards } from './boards.mjs';
import { bjtTypes } from './semiconductors.mjs';
import { advanceSolarCharge, hasSolarCharge, initialSolarCharge } from './solar-charge.mjs';

export const sampleMilliseconds = 50;
export const stepMilliseconds = 100;
const maxSubstepMilliseconds = 25;
const sampleLimit = 1500;
const scopeSampleLimit = 72000;
const samplesPerCycle = 64;
const gamma = 1 - Math.SQRT1_2;
const stageRatio = (1 - gamma) / gamma;
const eventTolerance = 1e-6;
const failedMagneticStates = new Set(['short', 'conflict', 'capacitor-conflict', 'inductor-open', 'nonconvergent', 'singular', 'overcurrent']);
const failedTimingStates = new Set(['ic-unstable', 'ic-output-conflict', 'timer-unstable', 'timer-rate', 'nonconvergent', 'zener-power']);
const timerEventLimit = 128;

// Local error on energy-storage state. A voltage or current near zero needs
// an absolute tolerance as well as a relative one. The two solutions use
// identical source edges and no device events are committed by a trial.
function stepError(coarse, fine, voltages, currents, driveStates) {
  let worst = 0;
  function compare(ids, key, floor) {
    for (const [id,initial] of ids) {
      const a = coarse.parts.get(id)[key], b = fine.parts.get(id)[key];
      const scale = Math.max(Math.abs(initial), Math.abs(a), Math.abs(b));
      worst = Math.max(worst, Math.abs(a-b)/(floor + 0.00035*scale));
    }
  }
  compare(voltages,'voltage',0.0003);
  compare(currents,'current',0.0000003);
  compare(driveStates,'driveVoltage',0.0003);
  return worst;
}

function updateTimers(changes, states) {
  for (const { id, state } of changes) states.set(id, state);
}

function settleTimers(solveAt, timing, timers) {
  const seen = new Set();
  while (true) {
    const result = solveAt(timing);
    const changes = timerTransitions(timers, result.parts, timing.timerStates);
    if (!changes.length) return result;
    const signature = JSON.stringify([...timing.timerStates]);
    if (seen.has(signature) || seen.size > 40 + timers.length) {
      result.warnings.push({ code: 'timer-unstable', id: changes[0].id });
      return result;
    }
    seen.add(signature);
    updateTimers(changes, timing.timerStates);
  }
}

function stateValues(values, result, key, scale = null) {
  return new Map([...values].map(([id, value]) => {
    const solved = result.parts.get(id)[key];
    return [id, scale === null ? solved : value + scale * (solved - value)];
  }));
}

function relayEvents(relays, positions, time) {
  return relays.map(({ id }) => {
    const energized = !positions.get(id);
    positions.set(id, energized);
    return { id, time, position: energized ? 'no' : 'nc' };
  });
}

export class TransientRun {
  constructor(stimulus=null){this.stimulus=stimulus}
  elapsed = 0;
  driveStates = new Map();
  voltages = new Map();
  currents = new Map();
  relayPositions = new Map();
  relayEvents = [];
  timerStates = new Map();
  boardStates = new Map();
  junctionStates = new Map();
  samples = [];
  scopeSamples = [];
  scopeKey = null;
  solarRun = null;

  synchronize(circuit, marker = null, restored = null) {
    if (hasSolarCharge(circuit)) return this.synchronizeSolar(circuit);
    const ids = circuit.components.filter(item => item.type === 'capacitor').map(item => item.id);
    const coils = circuit.components.filter(item => magneticTypes.includes(item.type)).map(item => item.id);
    const relays = circuit.components.filter(item => item.type === 'relay');
    const timers = circuit.components.filter(item => item.type === 'timer555');
    const hasBjt = circuit.components.some(item => bjtTypes.includes(item.type));
    const reconcile = (keys, values, fallback, initial) => new Map(keys.map(id => [id, values.get(id) ?? fallback?.get(id) ?? initial]));
    this.voltages = reconcile(ids, this.voltages, restored?.voltages, 0);
    this.currents = reconcile(coils, this.currents, restored?.currents, 0);
    this.relayPositions = reconcile(relays.map(item => item.id), this.relayPositions, restored?.relayPositions, false);
    this.timerStates = reconcile(timers.map(item => item.id), this.timerStates, restored?.timerStates, initialTimer());
    const time = this.elapsed / 1000;
    const timerStates = new Map(this.timerStates);
    const boardStates = reconcileBoards(circuit, this.boardStates, this.elapsed);
    const driven = circuit.components.filter(c => c.opampModel === 'rail');
    const history = restored?.driveStates ?? this.driveStates;
    const timing = { voltages: this.voltages, currents: this.currents, relayPositions: this.relayPositions, timerStates, boardStates,
      driveStates: new Map(driven.filter(c=>history?.has(c.id)).map(c=>[c.id,history.get(c.id)])),
      junctionSeed: restored?.junctionStates ?? this.junctionStates, time };
    const solveAt = createCircuitSolver(circuit,this.stimulus);
    let result = settleTimers(solveAt, timing, timers);
    const transitions = relayTransitions(relays, result.parts, this.relayPositions);
    if (transitions.length && this.valid(result)) {
      const positions = new Map(this.relayPositions);
      const events = relayEvents(transitions, positions, time);
      result = settleTimers(solveAt, { ...timing, relayPositions: positions }, timers);
      if (this.valid(result)) { this.relayPositions = positions; this.recordRelayEvents(events); }
    }
    if (this.valid(result)) this.timerStates = timerStates;
    if (this.valid(result)) {
      result = runBoards(boardStates, time, result, () => settleTimers(solveAt, { ...timing, relayPositions: this.relayPositions }, timers));
      this.boardStates = boardStates;
    }
    if (this.valid(result)) {
      this.junctionStates = result.junctionStates;
      this.driveStates = new Map(driven.map(c => [c.id,result.parts.get(c.id)?.driveVoltage]).filter(([,v])=>Number.isFinite(v)));
    }
    const scope = circuit.scope;
    const key = scope ? JSON.stringify([
      scope.reference, scope.ch1, scope.ch2, driven.map(c=>c.id), circuit.components.map(c=>c.diodeModel),
      circuit.components.map(({ id, type, volts, zenerVolts, signal, ohms, microfarads, closed, position, henries, coilOhms, pickup, dropout, powered, sketch }) =>
        [id, type, volts, zenerVolts, signal, ohms, microfarads, coils.length || timers.length || boardStates.size || hasBjt ? null : closed,
          coils.length || timers.length || boardStates.size || hasBjt ? null : position, henries, coilOhms, pickup, dropout, powered, sketch]),
      circuit.wires.map(({ a, b }) => [a, b]),
      circuit.meter?.mode === 'current' ? circuit.meter : null
    ]) : null;
    if (key !== this.scopeKey) { this.scopeSamples = []; this.scopeKey = key; }
    if (scope && this.valid(result)) {
      const point = this.scopePoint(scope, result, time);
      const last = this.scopeSamples.at(-1);
      if (point.time !== last?.time || point.ch1 !== last.ch1 || point.ch2 !== last.ch2) this.scopeSamples.push(point);
    }
    if (this.valid(result)) this.record(result, marker);
    return result;
  }

  advance(circuit, milliseconds, options) {
    return this.advanceSlices(circuit, milliseconds, options).next().value;
  }

  // The UI can suspend between trials. Unfinished trials and scope points stay
  // local until the complete interval commits. Synchronous callers never yield.
  *advanceSlices(circuit, milliseconds, { maxSubstepSeconds = Infinity, solarSpeed = 1, maxTrials = 40000, cancelled = () => false, observe = null } = {}, shouldYield) {
    if (hasSolarCharge(circuit)) return this.advanceSolar(circuit, milliseconds, solarSpeed);
    const solveAt = createCircuitSolver(circuit,this.stimulus);
    const generators = circuit.components.filter(part => part.type === 'generator').map(part=>
      part.id===this.stimulus?.target?{...part,signal:{frequency:this.stimulus.bandwidth,overrideWave:this.stimulus.signal}}:part);
    const sourceValid = result => generators.every(part => Number.isFinite(result.parts.get(part.id)?.voltage));
    const fastest = Math.max(0, ...generators.map(part => part.signal.frequency));
    const relays = circuit.components.filter(item => item.type === 'relay');
    const timers = circuit.components.filter(item => item.type === 'timer555');
    const coupledBjt = this.voltages.size && circuit.components.some(item => bjtTypes.includes(item.type));
    const relayStep = Math.min(Infinity, ...relays.map(item => Math.max(.0001, item.henries / item.coilOhms / 16)));
    const maxStep = Math.min(timers.length ? .004 : this.currents.size ? .004 : maxSubstepMilliseconds / 1000,
      coupledBjt ? .0025 : Infinity, maxSubstepSeconds, relayStep, fastest ? 1 / (samplesPerCycle * fastest) : Infinity);
    const end = (this.elapsed + milliseconds) / 1000;
    let time = this.elapsed / 1000;
    let voltages = this.voltages;
    let currents = this.currents;
    let driveStates = this.driveStates;
    const relayPositions = new Map(this.relayPositions);
    const timerStates = new Map(this.timerStates);
    const boardStates = copyBoards(reconcileBoards(circuit, this.boardStates, this.elapsed));
    let junctionSeed = this.junctionStates;
    const accepted = result => this.valid(result) && sourceValid(result);
    const solveInstant = time => settleTimers(solveAt, { voltages, currents, driveStates, relayPositions, timerStates, boardStates, junctionSeed, time }, timers);
    let result = runBoards(boardStates, time, solveInstant(time), () => solveInstant(time));
    if (!accepted(result)) return { result, advanced: false };
    junctionSeed = result.junctionStates;
    const trace = [];
    const events = [];
    let switchCount = 0;
    const scope = circuit.scope;
    const stepTo = (target, beforeEdge, start = time, state = {voltages, currents, driveStates}, initialSeed = junctionSeed) => {
      const dt = target - start;
      // Both capacitor voltages and inductor currents use the same two
      // stiffly accurate SDIRK stages and the same electrical topology.
      let intermediate = state;
      let seed = initialSeed;
      if (voltages.size || currents.size || driveStates.size) {
        const first = solveAt({ ...intermediate, relayPositions, timerStates, boardStates, junctionSeed: seed, dt: gamma * dt, time: start + gamma * dt });
        if (!accepted(first)) return first;
        seed = first.junctionStates;
        intermediate = {
          voltages: stateValues(state.voltages, first, 'voltage', stageRatio),
          currents: stateValues(state.currents, first, 'current', stageRatio),
          driveStates: stateValues(state.driveStates, first, 'driveVoltage', stageRatio)
        };
      }
      return solveAt({ ...intermediate, relayPositions, timerStates, boardStates, junctionSeed: seed, dt: gamma * dt, time: target, beforeEdge });
    };
    const transitionsAt = result => ({
      relays: relayTransitions(relays, result.parts, relayPositions),
      timers: timerTransitions(timers, result.parts, timerStates)
    });
    const switched = ({ relays, timers }) => relays.length || timers.length;
    const stats = this.integration = { accepted:0, rejected:0, trials:0, maxError:0, topologyChanges:0 };
    const initial = result;
    const interrupted = code => ({
      result: { ...initial, warnings: [...initial.warnings,{code}] }, advanced:false
    });
    let proposed = maxStep;
    const dynamic = voltages.size || currents.size || driveStates.size;
    while (time < end - 1e-12) {
      const boardEvents = nextBoardEvents(boardStates, time);
      const edge = Math.min(boardEvents.edge, ...generators.map(part => nextSquareEdge(part.signal, time)));
      let nextTime = Math.min(time + proposed, edge, boardEvents.tick, end);
      const atEdge = at => Math.abs(at - edge) < 1e-12;
      while (true) {
        if (shouldYield?.()) yield;
        if (cancelled()) return interrupted('integration-cancelled');
        const dt = nextTime - time;
        if (++stats.trials > maxTrials || !(dt > 0)) return interrupted('integration-limit');
        result = stepTo(nextTime, atEdge(nextTime));
        if (!dynamic) break;
        // Step doubling assumes a smooth right hand side. In a regenerative
        // BJT pair a conducting junction changes the algebraic solution.
        // Accept the bounded switching step and restart control on its new branch.
        if (coupledBjt && accepted(result) && [...result.junctionStates].some(([k,on]) => junctionSeed.get(k)!==on)) {
          stats.topologyChanges++;
          proposed = maxStep;
          break;
        }
        const middle = time + dt/2;
        const first = accepted(result) ? stepTo(middle,false) : result;
        const second = accepted(first) ? stepTo(nextTime,atEdge(nextTime),middle,{
          voltages:stateValues(voltages,first,'voltage'),
          currents:stateValues(currents,first,'current'),
          driveStates:stateValues(driveStates,first,'driveVoltage')
        },first.junctionStates) : first;
        if (!accepted(second)) {
          if (coupledBjt && accepted(result) && second.warnings.some(w => w.code==='nonconvergent')) {
            stats.topologyChanges++;
            proposed = maxStep;
            break;
          }
          if (!second.warnings.some(w => w.code === 'nonconvergent') || dt < 1e-9)
            return {result:second,advanced:false};
          nextTime = middle;
          stats.rejected++;
          continue;
        }
        const error = stepError(result,second,voltages,currents,driveStates);
        if (coupledBjt && [...second.junctionStates].some(([k,on]) => junctionSeed.get(k)!==on)) {
          stats.topologyChanges++;
          result = second;
          proposed = maxStep;
          break;
        }
        const fraction = Math.min(2.5,Math.max(0.15,0.85/Math.cbrt(Math.max(error,1e-12))));
        proposed = Math.min(maxStep,dt*fraction);
        if (error > 1 || switched(transitionsAt(first))) {
          if (dt <= 1e-11) return interrupted('integration-limit');
          stats.rejected++;
          nextTime = error > 1 ? time + proposed : middle;
          continue;
        }
        stats.maxError = Math.max(stats.maxError,error);
        result = second;
        break;
      }
      if (!accepted(result)) return { result, advanced: false };
      let transitions = transitionsAt(result);
      if (switched(transitions)) {
        // Integrate to the earliest threshold before changing topology.
        let low = time;
        while (nextTime - low > eventTolerance) {
          const mid = (low + nextTime) / 2;
          const halfAt = (time + mid)/2;
          const half = stepTo(halfAt,false);
          if (!accepted(half)) return {result:half,advanced:false};
          const trial = stepTo(mid, atEdge(mid), halfAt, {
            voltages:stateValues(voltages,half,'voltage'),
            currents:stateValues(currents,half,'current'),
            driveStates:stateValues(driveStates,half,'driveVoltage')
          },half.junctionStates);
          if (!accepted(trial)) return { result: trial, advanced: false };
          const crossing = transitionsAt(trial);
          if (switched(crossing)) { nextTime = mid; result = trial; transitions = crossing; }
          else low = mid;
        }
      }
      voltages = stateValues(voltages, result, 'voltage');
      currents = stateValues(currents, result, 'current');
      driveStates = stateValues(driveStates, result, 'driveVoltage');
      junctionSeed = result.junctionStates;
      if (scope) trace.push(this.scopePoint(scope, result, nextTime));
      const tick = Math.abs(nextTime - boardEvents.tick) < 1e-10;
      if (switched(transitions) || atEdge(nextTime) || tick) {
        switchCount += transitions.timers.length;
        if (switchCount > timerEventLimit) {
          result.warnings.push({ code: 'timer-rate', id: transitions.timers[0].id });
          return { result, advanced: false };
        }
        events.push(...relayEvents(transitions.relays, relayPositions, nextTime));
        updateTimers(transitions.timers, timerStates);
        if (switched(transitions) || atEdge(nextTime)) result = solveInstant(nextTime);
        if (tick) result = runBoards(boardStates, nextTime, result, () => solveInstant(nextTime));
        if (!accepted(result)) return { result, advanced: false };
        junctionSeed = result.junctionStates;
        if (scope) trace.push(this.scopePoint(scope, result, nextTime));
      }
      if(observe)observe(nextTime,result);
      stats.accepted++;
      time = nextTime;
    }
    this.voltages = voltages;
    this.currents = currents;
    this.driveStates = driveStates;
    this.relayPositions = relayPositions;
    this.timerStates = timerStates;
    this.boardStates = boardStates;
    this.junctionStates = junctionSeed;
    this.elapsed += milliseconds;
    this.recordRelayEvents(events);
    this.record(result);
    for (const point of trace) this.scopeSamples.push(point);
    if (this.scopeSamples.length > scopeSampleLimit + 2048) this.scopeSamples.splice(0, this.scopeSamples.length - scopeSampleLimit);
    return { result, advanced: true };
  }

  valid(result) {
    return [...this.voltages.keys()].every(id => Number.isFinite(result.parts.get(id)?.voltage))
      && [...this.currents.keys()].every(id => Number.isFinite(result.parts.get(id)?.current))
      && !result.warnings.some(({ code }) => code.startsWith('solar-'))
      && !result.warnings.some(({ code }) => failedTimingStates.has(code))
      && (!this.currents.size || !result.warnings.some(({ code }) => failedMagneticStates.has(code)));
  }

  synchronizeSolar(circuit, solveAt = createCircuitSolver(circuit)) {
    const battery = circuit.components.find(item => item.type === 'rechargeable');
    if (battery && (!this.solarRun || battery.id !== this.solarRun.battery || battery.initialSoc !== this.solarRun.initialSoc)) {
      this.solarRun = { battery: battery.id, initialSoc: battery.initialSoc, state: initialSolarCharge(battery.initialSoc),
        samples: [], events: [], exhausted: false, completed: false };
      this.elapsed = 0;
    }
    const result = solveAt({ solarState: this.solarRun?.state });
    if (result.solar) this.recordSolar(result.solar);
    return result;
  }

  advanceSolar(circuit, milliseconds, speed) {
    const solveAt = createCircuitSolver(circuit);
    const initial = this.synchronizeSolar(circuit, solveAt);
    if (!initial.solar) return { result: initial, advanced: false };
    const run = this.solarRun;
    const { panel, loadOhms } = initial.solar.topology;
    const previousFull = run.state.full;
    const { state, events, exhausted } = advanceSolarCharge(panel, run.state, loadOhms, milliseconds * speed / 1000);
    if (previousFull && initial.solar.light && !initial.solar.full) {
      events.unshift({ kind: 'recharge', seconds: run.state.seconds, soc: run.state.soc });
    }
    run.state = state;
    run.exhausted = exhausted;
    this.elapsed = state.seconds * 1000;
    run.events.push(...events);
    if (run.events.length > 100) run.events.splice(0, run.events.length - 100);
    const completed = !run.completed && events.some(({ kind }) => kind === 'full');
    if (completed) run.completed = true;
    const result = solveAt({ solarState: state });
    this.recordSolar(result.solar, events.length > 0);
    return { result, advanced: !exhausted, solarCompleted: completed };
  }

  recordSolar(result, force = false) {
    const { samples, state } = this.solarRun;
    const sample = { seconds: state.seconds, soc: state.soc, current: result.batteryCurrent, output: result.outputCurrent };
    const last = samples.at(-1);
    if (last?.seconds === sample.seconds) {
      Object.assign(last, sample);
      return;
    }
    if (last && !force && sample.seconds - last.seconds < 8) return;
    samples.push(sample);
    if (samples.length > sampleLimit) {
      // Preserve the start and recent samples while reducing older samples.
      samples.splice(1, 500, ...samples.slice(1, 501).filter((_, index) => index % 2 === 1));
    }
  }

  recordRelayEvents(events) {
    this.relayEvents.push(...events);
    if (this.relayEvents.length > sampleLimit) this.relayEvents.splice(0, this.relayEvents.length - sampleLimit);
  }

  scopePoint(scope, result, time) {
    return { time, ch1: result.voltageBetween(scope.ch1, scope.reference), ch2: result.voltageBetween(scope.ch2, scope.reference) };
  }

  record(result, marker = null) {
    const values = new Map();
    for (const id of [...this.voltages.keys(), ...this.currents.keys()]) {
      const { voltage, current } = result.parts.get(id);
      if (Number.isFinite(voltage) || (this.currents.has(id) && Number.isFinite(current))) values.set(id, { voltage, current });
    }
    if (!values.size) return;
    const last = this.samples.at(-1);
    if (!marker && last?.time === this.elapsed && last.values.size === values.size
      && [...values].every(([id, reading]) => last.values.get(id)?.voltage === reading.voltage && last.values.get(id)?.current === reading.current)) return;
    this.samples.push({ time: this.elapsed, values, marker });
    if (this.samples.length > sampleLimit) this.samples.splice(0, this.samples.length - sampleLimit);
  }
}
