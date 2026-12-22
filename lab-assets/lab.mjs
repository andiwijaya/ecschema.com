import { capacitanceValid, changeoverPositions, copy, dcVoltageValid, deleteSaved, emptyCircuit, emptyMeter, erase, exportCircuit, importCircuit, junctionKey, meterPort, part, readSaved, resistanceValid, saveCircuit, types, uid, wire, zenerVoltageValid } from './model.mjs';
import { circuitBounds, closestPoint, formatMeterValue, formatQuantity, icPinNames, layout, wirePaths, setCameraView, updateIC, updateLed, updateRelay, viewOf } from './schematic.mjs';
import { solve } from './solver.mjs';
import { validateCircuit } from './model.mjs';
import { assemblyTemplateSlugs, templateCircuit, templates } from './templates.mjs';
import { classABSlug, classBSlug } from './class-ab-templates.mjs';
import { soundSystemTemplates } from './sound-system-templates.mjs';
import { icStrings, labExperience, magneticStrings, meterStrings, powerStrings, scopeStrings, sketchStrings, strings, transientStrings, transistorStrings } from './strings.mjs';
import { coilCurrentLimits, coilResistanceLimits, coilValid, inductanceLimits, inductanceValid, magneticTypes, mosfet } from './magnetic.mjs';
import { integratedTypes, logicTypes, supplyRanges } from './integrated.mjs';
import { sampleMilliseconds, stepMilliseconds, TransientRun } from './transient.mjs';
import { transientChart } from './transient-chart.mjs';
import { scopeView } from './scope-view.mjs';
import { emptyScope, scopeLeads } from './scope.mjs';
import { signalLimits, validSignal, waveforms } from './signals.mjs';
import { meterLessonCircuit, meterLessons } from './meter-lessons.mjs';
import { ContinuityBuzzer } from './meter-audio.mjs';
import { initializeMissions } from './mission-ui.mjs';
import { missionStrings } from './mission-strings.mjs';
import { boardLimit, boardPinLabel, boards, compileBoard, hasBoards } from './boards.mjs';
import { bjtTypes } from './semiconductors.mjs';
import { initializeWorkspace } from './workspace.mjs';
import { clearDraft, readDraft, writeDraft } from './lab-draft.mjs';
import { hasSolarCharge, solarSpeeds, validInitialSoc, validIrradiance } from './solar-charge.mjs';
import { solarView } from './solar-view.mjs';
import { solarStrings } from './solar-strings.mjs';
import './share.mjs';

const $ = selector => document.querySelector(selector);
const page = $('#lab');
const troubleshooting = page.hasAttribute('data-troubleshooting');
const board = $('#schematic');
const language = document.documentElement.lang;
const t = strings[language];
const m = meterStrings[language];
const s = missionStrings[language];
const tr = transientStrings[language];
const sc = scopeStrings[language];
const mg = magneticStrings[language];
const ic = icStrings[language];
const power = powerStrings[language];
const sk = sketchStrings[language];
const bjt = transistorStrings[language];
const ux = labExperience[language];
const compactPointer = matchMedia('(pointer: coarse), (max-width: 900px)');
const labParams = new URLSearchParams(location.search);
const circuitParam = page.dataset.circuit || labParams.get('circuit');
const defaultLesson = templates.find(item => item.slug === circuitParam) ?? templates[0];
const courseAssembly = !troubleshooting && assemblyTemplateSlugs.includes(circuitParam) && labParams.get('setup') === 'assembly';
const handoffKey = 'ecschema.lab.language';
const state = {
  circuit: templateCircuit(defaultLesson.slug, language, { assembly: courseAssembly }), lesson: courseAssembly ? null : defaultLesson.slug,
  camera: null, selection: null, tool: null, pending: null, showCurrent: false,
  simulation: defaultLesson.type && !defaultLesson.transient && !troubleshooting ? 'running' : 'ready', result: null, solveError: false, past: [], future: [],
  meterOpen: Boolean(!troubleshooting && !defaultLesson.instrument && defaultLesson.type !== 'solar' &&
    (defaultLesson.transient || defaultLesson.type === 'bjt')),
  scopeOpen: Boolean(defaultLesson.instrument && !troubleshooting),
  soundEnabled: false, soundUnavailable: false, dirty: false
};
let entryVisible = !circuitParam && !location.hash;
let recovery = null;
let draftError = false;
let savedDocument = null;
let transient = new TransientRun();
let transientTimer = null;
let analyzing = false;
let solarSpeed = 60;
const hasCapacitor = circuit => circuit.components.some(item => item.type === 'capacitor');
const hasGenerator = circuit => circuit.components.some(item => item.type === 'generator');
const hasMagnetic = circuit => circuit.components.some(item => magneticTypes.includes(item.type));
const hasTimer = circuit => circuit.components.some(item => item.type === 'timer555');
const hasBjt = circuit => circuit.components.some(item => bjtTypes.includes(item.type));
const usesTime = circuit => Boolean(circuit.scope || hasCapacitor(circuit) || hasGenerator(circuit) || hasMagnetic(circuit) || hasTimer(circuit) || hasBoards(circuit) || hasSolarCharge(circuit));
let sketchBoardId = '';
const drafts = new Map();
const draftKey = id => `${state.circuit.id}:${id}`;
const sketchBoard = () => state.circuit.components.find(item => item.id === sketchBoardId && Object.hasOwn(boards, item.type));
const microSwitch = () => hasBoards(state.circuit) ? state.circuit.components.find(item => item.type === 'switch' && item.id === 'S1') : null;
const isTransient = () => !troubleshooting && usesTime(state.circuit);
const clockFormat = new Intl.NumberFormat(language, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const clockText = $('#transient-clock')?.firstChild;
const clockRefreshMilliseconds = 500;
let displayedClockMilliseconds = 0;
const eventFormat = new Intl.NumberFormat(language, { maximumFractionDigits: 3 });
const renderChart = troubleshooting ? null : transientChart($('#transient-panel'), language);
const renderSolar = troubleshooting ? null : solarView($('#solar-results'), $('#solar-summary'), language, {
  configure(irradiance, initialSoc) {
    const panel = state.circuit.components.find(item => item.type === 'solar-panel');
    const battery = state.circuit.components.find(item => item.type === 'rechargeable');
    if (!panel || !validIrradiance(irradiance)) return;
    const applyInitial = battery && state.simulation === 'ready' && validInitialSoc(initialSoc);
    if (panel.irradiance === irradiance && (!applyInitial || battery.initialSoc === initialSoc)) return;
    change(() => {
      panel.irradiance = irradiance;
      if (applyInitial) battery.initialSoc = initialSoc;
    });
  },
  setLoad(closed) { setSwitch(state.circuit.components.find(item => item.type === 'switch'), closed); },
  setSpeed(value) { if (solarSpeeds.includes(value)) solarSpeed = value; },
  reset() { actions.reset(); }
});
const renderScope = troubleshooting ? null : scopeView($('#scope-panel'), $('.scope-tools'), language, (key, value, live) => {
  if (live) { state.circuit.scope[key] = value; renderInstruments(); }
  else change(() => { state.circuit.scope[key] = value; }, { recalc: false });
});
const buzzer = new ContinuityBuzzer(window.AudioContext ?? window.webkitAudioContext);
if (!troubleshooting) {
  try {
    const handoff = JSON.parse(sessionStorage.getItem(handoffKey) ?? 'null');
    sessionStorage.removeItem(handoffKey);
    if (!page.dataset.circuit && handoff?.locale === language) {
      state.circuit = importCircuit(handoff.circuit);
      state.lesson = handoff.lesson;
      state.simulation = usesTime(state.circuit) ? 'ready' : handoff.simulation;
      state.meterOpen = handoff.meterOpen ?? Boolean(state.circuit.meter);
      state.scopeOpen = handoff.scopeOpen ?? Boolean(state.circuit.scope);
      state.dirty = handoff.dirty === true;
      entryVisible = false;
    }
  } catch { /* A damaged or unavailable session draft does not block the lab. */ }
  refreshDraft();
  if (state.dirty) storeDraft();
}
const framing = courseAssembly && state.lesson === null && !state.dirty
  ? templateCircuit(defaultLesson.slug, language) : state.circuit;
state.camera = circuitBounds(framing);
const workspace = troubleshooting ? null : initializeWorkspace($('#workbench'), {
  onFiles: () => { $('#open-error').textContent = ''; renderSaved(); },
  onScope: () => { if (!state.scopeOpen) actions['scope-toggle'](); },
  preferScope: state.scopeOpen,
  onMeter() { state.meterOpen = true; renderMeter(); renderOhmsReading(); }
});

function element(tag, content, properties = {}) {
  const node = document.createElement(tag);
  if (content !== undefined) node.textContent = content;
  for (const [key, value] of Object.entries(properties)) node[key] = value;
  return node;
}

function button(label, action) {
  const btn = element('button', label, { type: 'button', className: 'lab-button' });
  btn.addEventListener('click', action);
  return btn;
}

function announce(message) { $('#action-status').textContent = message; }
const quantity = (value, unit) => formatQuantity(value, unit, language);
const record = () => ({
  circuit: copy(state.circuit), lesson: state.lesson, scopeOpen: state.scopeOpen, meterOpen: state.meterOpen, dirty: state.dirty,
  storedState: { voltages: new Map(transient.voltages), currents: new Map(transient.currents), driveStates:new Map(transient.driveStates),
    relayPositions: new Map(transient.relayPositions), timerStates: new Map(transient.timerStates), junctionStates: new Map(transient.junctionStates) }
});
const meterLeads = { 'meter-red': 'red', 'meter-black': 'black', 'meter-pair-red': 'red', 'meter-pair-black': 'black' };
const activeMeterLead = () => meterLeads[state.tool] ?? null;
const activeScopeLead = () => state.tool?.startsWith('scope-') ? state.tool.slice(6) : null;
const selectedItem = () => {
  if (!state.selection) return null;
  const list = { component: 'components', wire: 'wires', junction: 'junctions' }[state.selection.kind];
  return state.circuit[list].find(item => item.id === state.selection.id);
};

function reportSimulation(marker, restored) {
  cancelTick();
  state.solveError = false;
  state.result = null;
  if (state.simulation === 'running' || isTransient()) {
    try {
      const start = performance.now();
      if (isTransient()) {
        state.result = transient.synchronize(state.circuit, marker, restored);
        if (!transient.valid(state.result) && state.simulation === 'running') state.simulation = 'stopped';
      } else state.result = solve(state.circuit, mission?.defect());
      board.dataset.solveMs = (performance.now() - start).toFixed(3);
    } catch (error) {
      state.solveError = true;
      console.error('ECSchema simulation', error);
    }
  }
}

function advanceTime(milliseconds, pending) {
  try {
    const slice = pending?.next();
    if (slice && !slice.done) return false;
    const { result, advanced, solarCompleted } = slice ? slice.value : transient.advance(state.circuit, milliseconds, { solarSpeed });
    state.result = result;
    if (!advanced) state.simulation = 'stopped';
    if (solarCompleted) document.dispatchEvent(new CustomEvent('ecschema-solar-complete'));
  } catch (error) {
    state.result = null;
    state.solveError = true;
    state.simulation = 'stopped';
    console.error('ECSchema transient simulation', error);
  }
  if (state.showCurrent && !gesture && !board.contains(document.activeElement)) draw();
  else {
    for (const led of board.querySelectorAll('[data-led-state]')) updateLed(led, state.result?.parts.get(led.dataset.component));
    for (const relay of board.querySelectorAll('[data-relay-state]')) updateRelay(relay, state.result?.parts.get(relay.dataset.component));
    for (const chip of board.querySelectorAll('[data-ic-state]')) updateIC(chip, state.result?.parts.get(chip.dataset.component));
  }
  const part = selectedItem();
  if (part) {
    const cells = $('#component-detail').querySelectorAll('.readings dd');
    for (const [index, [, reading]] of measurements(part, state.selection.kind).entries()) {
      if (cells[index] && cells[index].textContent !== reading) cells[index].textContent = reading;
    }
  }
  updateTimeControls({ tick: true });
  renderProbe();
  renderMeter();
  renderStatus();
  renderInstruments();
  return true;
}

function cancelTick() {
  if (transientTimer !== null) clearTimeout(transientTimer);
  transientTimer = null;
}

function syncTimer(delay = sampleMilliseconds) {
  if (analyzing || !isTransient() || state.simulation !== 'running') return cancelTick();
  if (transientTimer !== null) return;
  transientTimer = setTimeout(() => {
    if (document.hidden && hasSolarCharge(state.circuit)) {
      transientTimer = null;
      return syncTimer();
    }
    // Let input, including Pause, run between solver trials. Never enqueue
    // catch-up ticks on a busy device or change the simulated time step.
    const started = performance.now();
    let deadline;
    const pending = transient.advanceSlices(state.circuit, sampleMilliseconds, { solarSpeed }, () => performance.now() >= deadline);
    function resume() {
      deadline = performance.now() + 10;
      if (!advanceTime(sampleMilliseconds, pending)) {
        transientTimer = setTimeout(resume, 0);
        return;
      }
      transientTimer = null;
      syncTimer(Math.max(8, sampleMilliseconds - (performance.now() - started)));
    }
    resume();
  }, delay);
}

function activeChangeover() {
  const switches = state.circuit.components.filter(item => item.type === 'changeover');
  return switches.length === 1 ? switches[0] : switches.find(item => item.id === state.selection?.id);
}

function activeGateSwitch() {
  if (!['mosfet-led-switch', 'relay-driver'].includes(state.lesson)) return null;
  if (!state.circuit.components.some(item => item.type === 'mosfet')) return null;
  return state.circuit.components.find(item => item.id === 'S1' && item.type === 'switch');
}

function icActions() {
  const part = id => state.circuit.components.find(item => item.id === id && item.type === 'switch');
  const one = part('S1'), two = part('S2');
  if (!one) return null;
  if (state.lesson === '555-enabled-blink') return { label: ic.enable, rows: [[ic.permit, one, true], [ic.inhibit, one, false]] };
  if (state.lesson === '555-single-pulse') return { label: ic.trigger, rows: [[ic.fire, one, true], [ic.release, one, false]] };
  if (state.lesson === 'logic-truth-table' && two) return { label: ic.controls,
    rows: [[ic.inputA, one, !one.closed], [ic.inputB, two, !two.closed]] };
  return null;
}

function renderICControls() {
  const controls = icActions();
  $('#ic-controls').hidden = !controls;
  if (!controls) return;
  meterText('ic-control-label', controls.label);
  for (const [i, name] of ['ic-first', 'ic-second'].entries()) {
    const button = $(`[data-action=${name}]`);
    const [label, item, next] = controls.rows[i];
    if (button.textContent !== label) button.textContent = label;
    button.setAttribute('aria-pressed', String(state.lesson === 'logic-truth-table' ? item.closed : item.closed === next));
  }
}

const bjtButtons = ['bjt-first', 'bjt-second', 'bjt-release'];
function transistorControls() {
  const contact = id => state.circuit.components.find(item => item.type === 'switch' && item.id === id);
  const one = contact('S1'), two = contact('S2');
  if (!one || !hasBjt(state.circuit)) return null;
  if (state.lesson === 'bjt-astable') return { label: bjt.trigger, rows: [
    [bjt.hold, [[one, true]]], [bjt.releaseTrigger, [[one, false]]]
  ] };
  if (!two) return null;
  if (state.lesson === 'bjt-latch') return { label: bjt.latch, rows: [
    [bjt.set, [[one, false], [two, true]]], [bjt.reset, [[one, true], [two, false]]], [bjt.release, [[one, false], [two, false]]]
  ] };
  if (state.lesson === 'bjt-discrete-logic') return { label: bjt.logic, toggle: true, rows: [
    ['A', [[one, !one.closed]]], ['B', [[two, !two.closed]]]
  ] };
  return null;
}

function renderTransistorControls() {
  const controls = transistorControls();
  $('#bjt-controls').hidden = !controls;
  if (!controls) return;
  meterText('bjt-control-label', controls.label);
  bjtButtons.forEach((name, i) => {
    const control = $(`[data-action=${name}]`);
    const row = controls.rows[i];
    control.hidden = !row;
    if (!row) return;
    if (control.textContent !== row[0]) control.textContent = row[0];
    control.setAttribute('aria-pressed', String(controls.toggle ? row[1][0][0].closed : row[1].every(([item, value]) => item.closed === value)));
  });
  const output = $('#bjt-logic-values');
  output.hidden = !controls.toggle;
  if (controls.toggle) {
    const values = ['NOT', 'NAND', 'NOR'].map(name => `${name} ${quantity(state.result?.voltageBetween(`@${name}`, 'G1:g'), 'V')}`);
    meterText('bjt-logic-values', values.join(' · '));
  }
}

function applyTransistorControl(index) {
  const row = transistorControls()?.rows[index];
  if (!row || row[1].every(([item, value]) => item.closed === value)) return;
  change(() => { for (const [item, value] of row[1]) item.closed = value; }, { marker: row[0] });
}

function loadPathLabel(position) {
  if (state.lesson === 'bjt-emitter-follower') return position === 'charge' ? bjt.direct : bjt.buffer;
  const lesson = state.lesson ?? (courseAssembly ? circuitParam : null);
  if (lesson === classBSlug || lesson === classABSlug) {
    const test = position === 'charge';
    return language === 'id' ? (test ? 'Sinyal uji' : 'Input 0 V') : (test ? 'Test signal' : '0 V input');
  }
  if (soundSystemTemplates.some(({ slug }) => slug === lesson)) {
    return position === 'charge' ? 'Bypass' : language === 'id' ? 'Filter aktif' : 'Filter on';
  }
  return tr[position];
}

function updateTimeControls({ tick = false } = {}) {
  const active = isTransient();
  const running = state.simulation === 'running';
  const start = $('[data-action=start]'), pause = $('[data-action=stop]');
  start.disabled = running;
  pause.disabled = !running;
  pause.textContent = troubleshooting ? t.stop : tr.pause;
  $('[data-action=reset]').textContent = hasSolarCharge(state.circuit) ? solarStrings[language].reset
    : active ? hasCapacitor(state.circuit) ? tr.reset : sc.reset : t.reset;
  if (troubleshooting) return;
  start.textContent = state.simulation === 'stopped' && active ? (language === 'id' ? 'Lanjut' : 'Resume') : t.start;
  const appClock = $('#app-clock');
  appClock.hidden = !active;
  renderICControls();
  renderTransistorControls();
  const enable = microSwitch();
  $('#micro-controls').hidden = !enable;
  if (enable) {
    $('[data-action=micro-press]').setAttribute('aria-pressed', String(enable.closed));
    $('[data-action=micro-release]').setAttribute('aria-pressed', String(!enable.closed));
  }
  const gate = activeGateSwitch();
  $('#gate-controls').hidden = !gate;
  if (gate) for (const [action, closed] of [['gate-on', true], ['gate-off', false]]) {
    const control = $(`[data-action=${action}]`);
    control.setAttribute('aria-pressed', String(gate.closed === closed));
  }
  const step = $('[data-action=step]');
  step.hidden = !active;
  step.disabled = running;
  $('#transient-controls').hidden = !active;
  $('#probe-value').setAttribute('aria-live', active && running ? 'off' : 'polite');
  $('#meter-value').setAttribute('aria-live', active && running ? 'off' : 'polite');
  if (!active) return;
  const selector = activeChangeover();
  $('#transient-switch-controls').hidden = !selector;
  if (selector) {
    $('#transient-switch-id').textContent = state.lesson === 'bjt-emitter-follower' ? bjt.loadPath : selector.id;
    for (const position of changeoverPositions) {
      const control = $(`[data-action=${position}]`);
      if (control.textContent !== loadPathLabel(position)) control.textContent = loadPathLabel(position);
      control.setAttribute('aria-pressed', String(selector.position === position));
    }
  }
  // Keep the display steady between samples and show the exact time on user actions.
  const elapsed = transient.elapsed;
  if (!tick || !running || elapsed - displayedClockMilliseconds >= clockRefreshMilliseconds) {
    displayedClockMilliseconds = elapsed;
    const text = `${clockFormat.format(elapsed / 1000)} s`;
    if (clockText.data !== text) clockText.data = text;
    meterText('app-clock', text);
  }
}

function render() {
  $('#circuit-name').textContent = state.circuit.name;
  if (!troubleshooting) {
    meterText('app-document', state.circuit.name + (state.dirty ? ' •' : ''));
    const chosenWire = state.selection?.kind === 'wire' && selectedItem();
    meterText('app-selection', chosenWire ? chosenWire.a + ' ↔ ' + chosenWire.b : state.selection?.id ?? '');
    $('[data-action=delete-selected]').title = chosenWire ? chosenWire.a + ' ↔ ' + chosenWire.b : '';
    $('[data-action=undo]').disabled = !state.past.length;
    $('[data-action=redo]').disabled = !state.future.length;
    $('[data-action=delete-selected]').hidden = state.selection?.kind !== 'wire';
    $('[data-action=cancel-tool]').hidden = !state.pending && (!state.tool || state.tool === 'pan');
    const exercise = meterLessons.find(item => `dmm-${item.mode}` === state.lesson);
    const example = templates.find(item => item.slug === state.lesson);
    workspace.setInstructions(exercise?.[language].step ?? example?.[language][3] ?? '');
  }
  updateTimeControls();
  for (const control of document.querySelectorAll('[data-tool]')) {
    control.setAttribute('aria-pressed', String(control.dataset.tool === state.tool || (control.dataset.tool === 'wire' && Boolean(state.pending))));
  }
  for (const card of document.querySelectorAll('[data-example-card]')) card.classList.toggle('current', card.dataset.exampleCard === state.lesson);
  for (const control of document.querySelectorAll('[data-example]')) control.setAttribute('aria-pressed', String(control.dataset.example === state.lesson));
  const lead = activeMeterLead();
  const blank = !state.circuit.components.length && !state.circuit.junctions.length;
  const note = state.tool === 'move-selection' ? (language === 'id' ? 'Pilih posisi baru komponen.' : 'Choose the new component position.')
    : state.pending ? t.pending : activeScopeLead() ? sc.picking : lead ? m.picking(lead)
    : ['probe-p', 'probe-n'].includes(state.tool) ? t.chooseProbe : state.tool === 'wire' ? ux.firstWire
    : state.tool && state.tool !== 'pan' ? t.place : troubleshooting ? s.boardHelp : blank ? '' : ux.firstWire;
  const instruction = $('#canvas-instruction');
  meterText('canvas-instruction', note);
  instruction.toggleAttribute('data-active', Boolean(state.pending || (state.tool && state.tool !== 'pan')));
  $('#blank-board').hidden = !blank || (!troubleshooting && Object.hasOwn(types, state.tool));
  board.dataset.tool = state.tool ?? '';
  board.toggleAttribute('data-picking-terminal', Boolean(lead || activeScopeLead() || state.pending || ['wire', 'probe-p', 'probe-n'].includes(state.tool)));
  draw();
  renderInspector();
  if (!troubleshooting) renderConnections();
  if (!troubleshooting) renderProbe();
  renderMeter();
  if (!troubleshooting) { renderOhmsReading(); renderDraft(); }
  renderStatus();
  renderInstruments();
  mission?.render();
}

function renderOhmsReading() {
  const row = $('#ohms-reading');
  const reading = state.lesson === 'ohms-law' && state.result?.parts.get('R1');
  row.hidden = !reading || state.meterOpen;
  if (!row.hidden) {
    const text = `R1 · ${quantity(reading.voltage, 'V')} · ${quantity(reading.current, 'A')}`;
    if (row.firstElementChild.textContent !== text) row.firstElementChild.textContent = text;
  }
}

function refreshDraft() {
  try { recovery = readDraft(localStorage, language); } catch { recovery = null; }
}

function storeDraft() {
  try { recovery = writeDraft(localStorage, language, state); draftError = false; }
  catch { draftError = true; }
}

function renderDraft() {
  const resume = $('[data-action=resume-draft]');
  const status = $('#workspace-draft-status');
  resume.hidden = !recovery || (recovery.circuit.id === state.circuit.id && !entryVisible);
  for (const fileResume of document.querySelectorAll('[data-app-command=resume-draft]')) fileResume.hidden = resume.hidden;
  const saved = savedDocument === state.circuit.id;
  const localStatus = state.dirty ? (draftError ? ux.draftError : ux.draftSaved)
    : saved ? t.saved : state.lesson ? (language === 'id' ? 'Contoh bawaan' : 'Built-in example')
      : (language === 'id' ? 'Belum disimpan' : 'Not saved');
  meterText('workspace-draft-status', localStatus);
  status.dataset.dirty = String(state.dirty);
}

function renderInstruments() {
  if (troubleshooting) return;
  renderSolar({ active: hasSolarCharge(state.circuit), circuit: state.circuit, result: state.result,
    run: transient.solarRun, simulation: state.simulation, solarSpeed });
  renderSketch();
  renderRelayMonitor();
  renderICMonitor();
  renderRegulatorMonitor();
  renderScope(state.circuit.scope, transient.scopeSamples, state.result, state.scopeOpen,
    hasTimer(state.circuit) || hasBoards(state.circuit) || hasBjt(state.circuit), state.lesson === 'bjt-schmitt-trigger');
  if (state.scopeOpen && (hasGenerator(state.circuit) || state.lesson === 'bjt-astable')) $('#transient-panel').hidden = true;
  else renderChart(state.circuit, transient, state.result);
}

function renderSketch() {
  const items = state.circuit.components.filter(item => Object.hasOwn(boards, item.type));
  $('#sketch-panel').hidden = !items.length;
  if (!items.length) return;
  const target = $('#sketch-board');
  const listing = JSON.stringify(items.map(({ id, type }) => [id, type]));
  if (listing !== target.dataset.items) {
    target.dataset.items = listing;
    target.replaceChildren(...items.map(({ id, type }) => element('option', `${id} · ${boards[type].name}`, { value: id })));
  }
  const item = sketchBoard() ?? items[0];
  sketchBoardId = item.id;
  if (target.value !== item.id) target.value = item.id;
  const draft = drafts.get(draftKey(item.id));
  const source = $('#sketch-source');
  const text = draft?.text ?? item.sketch;
  if (source.value !== text) source.value = text;
  const entry = transient.boardStates.get(item.id)?.state;
  const fault = draft?.fault ?? entry?.fault;
  const message = fault ? sketchMessage(fault) : '';
  meterText('sketch-error', message);
  if (fault) {
    $('#sketch-editor-details').open = true;
    $('#sketch-error').dataset.line = String(fault.line);
  }
  $('[data-action=sketch-jump]').hidden = !fault;
  $('[data-action=sketch-apply]').disabled = text === item.sketch;
  meterText('sketch-changes', text !== item.sketch ? sk.pending : draft?.applied ? sk.setup : '');
  const power = $('[data-action=micro-power]');
  power.setAttribute('aria-pressed', String(item.powered));
  meterText('sketch-power', fault && !draft?.fault ? sk.status : item.powered ? sk.on : sk.off);
  const reading = state.result?.parts.get(item.id);
  const activePins = [...(reading?.pins ?? [])].filter(([pin, volts]) => pin !== 'vcc' && (volts !== null || entry?.pins.has(pin)));
  const values = $('#sketch-pins');
  const signature = JSON.stringify(activePins.map(([pin, volts]) => [pin, quantity(volts, 'V')]));
  if (values.dataset.signature !== signature) {
    values.dataset.signature = signature;
    values.replaceChildren(...activePins.map(([pin, volts]) => {
      const dd = element('dd', quantity(volts, 'V'));
      dd.dataset.sketchPin = pin;
      const row = element('div');
      row.append(element('dt', boardPinLabel(item.type, pin)), dd);
      return row;
    }));
  }
  const serial = $('#sketch-serial');
  const output = entry?.serial || sk.noSerial;
  if (serial.textContent !== output) {
    serial.textContent = output;
    serial.scrollTop = serial.scrollHeight;
  }
}

function sketchMessage(error) {
  const detail = error.detail ? ` (${error.detail})` : '';
  return `${sk.line} ${error.line} · ${sk.errors[error.code] ?? sk.errors.syntax}${detail}`;
}

$('#sketch-board')?.addEventListener('change', event => { sketchBoardId = event.target.value; renderSketch(); });
$('#sketch-source')?.addEventListener('input', event => {
  const item = sketchBoard();
  if (!item) return;
  drafts.set(draftKey(item.id), { text: event.target.value });
  renderSketch();
});

function applySketch() {
  const item = sketchBoard();
  if (!item) return;
  const draft = drafts.get(draftKey(item.id));
  if (!draft || draft.text === item.sketch) return;
  try { compileBoard(item, draft.text); }
  catch (error) {
    draft.fault = error;
    renderSketch();
    return;
  }
  change(() => {
    item.sketch = draft.text;
    draft.applied = true;
    delete draft.fault;
    transient = new TransientRun();
    state.simulation = 'ready';
  });
}

const bit = value => value === true ? 'HIGH' : value === false ? 'LOW' : '—';
const icState = result => result?.currentLimited ? (language === 'id' ? 'Batas arus' : 'Current limit') : ic.states[result?.region] ?? '—';

function renderICMonitor() {
  const chips = state.circuit.components.filter(item => item.type !== 'regulator' && integratedTypes.includes(item.type));
  const timer = chips.find(item => item.type === 'timer555');
  const primary = timer ?? chips.find(item => item.id === state.selection?.id) ?? chips[0];
  $('#ic-monitor').hidden = !primary;
  if (!primary) return;
  const logic = logicTypes.includes(primary.type);
  const paired = timer && chips.find(item => logicTypes.includes(item.type));
  const reading = state.result?.parts.get(primary.id);
  meterText('ic-title', `${primary.id} · ${t[primary.type]}`);
  meterText('ic-output-label', `${ic.output} · ${primary.id}`);
  for (const [key, visible, value] of [
    ['input-a', logic, bit(reading?.inputA)], ['input-b', logic && primary.type !== 'not', bit(reading?.inputB)],
    ['timing', Boolean(timer), quantity(reading?.threshold, 'V')], ['output', true, icState(reading)],
    ['secondary', Boolean(paired), icState(state.result?.parts.get(paired?.id))]
  ]) {
    $(`#ic-${key}-row`).hidden = !visible;
    if (visible) meterText(`ic-${key}`, value);
  }
  if (paired) meterText('ic-secondary-label', `${ic.output} · ${paired.id} (${t[paired.type]})`);
}

function regulatorValues(result) {
  return {
    status: power.states[result?.region] ?? '—',
    vin: quantity(result?.supply, 'V'),
    vout: quantity(result?.voltage, 'V'),
    current: quantity(result?.current, 'A'),
    loss: quantity(result?.power, 'W')
  };
}

function renderRegulatorMonitor() {
  const parts = state.circuit.components.filter(item => item.type === 'regulator');
  const item = parts.find(item => item.id === state.selection?.id) ?? parts[0];
  $('#regulator-monitor').hidden = !item;
  if (!item) return;
  meterText('regulator-title', `${item.id} · ${t.regulator}`);
  const result = state.result?.parts.get(item.id);
  $('#regulator-status').dataset.region = result?.region ?? '';
  for (const [key, value] of Object.entries(regulatorValues(result))) meterText(`regulator-${key}`, value);
}

function renderRelayMonitor() {
  const relays = state.circuit.components.filter(item => item.type === 'relay');
  const chosen = relays.find(item => item.id === state.selection?.id) ?? relays[0];
  $('#relay-monitor').hidden = !chosen;
  if (!chosen) return;
  const result = state.result?.parts.get(chosen.id);
  meterText('relay-title', `${chosen.id} · ${t.relay}`);
  meterText('relay-current', Number.isFinite(result?.current) ? `${eventFormat.format(result.current * 1000)} mA` : '—');
  const contact = $('#relay-position');
  contact.dataset.position = result?.current === null ? '' : result?.position ?? '';
  meterText('relay-position', contact.dataset.position ? `COM–${contact.dataset.position.toUpperCase()}` : '—');
  for (const [position, key] of [['no', 'pickup'], ['nc', 'dropout']]) {
    const event = transient.relayEvents.findLast(item => item.id === chosen.id && item.position === position);
    meterText(`relay-${key}`, event ? `${eventFormat.format(event.time * 1000)} ms` : '—');
  }
}

function draw() { viewOf(board, state.circuit, state, state.result, t, language); }

function measurements(item, kind) {
  const result = state.result;
  if (kind === 'wire') return [[t.current, quantity(result?.wireCurrents.get(item.id), 'A')]];
  if (kind === 'junction' || item.type === 'ground') {
    const key = kind === 'junction' ? junctionKey(item.id) : `${item.id}:g`;
    return [[t.voltage, quantity(result?.nodeVolts.get(key), 'V')]];
  }
  const values = result?.parts.get(item.id);
  if (item.type === 'regulator') return Object.entries(regulatorValues(values)).map(([key, value]) => [power[key], value]);
  if (integratedTypes.includes(item.type)) {
    const refs = icPinNames[item.type] ?? icPinNames.logic;
    const rows = [[t.operatingRegion, icState(values)], [ic.supply, quantity(values?.supply, 'V')], [ic.current, quantity(values?.current, 'A')]];
    for (const [pin, label] of Object.entries(refs)) if (types[item.type].includes(pin)) {
      const volts = result?.voltageBetween(`${item.id}:${pin}`, `${item.id}:low`);
      rows.push([label, quantity(volts, 'V')]);
    }
    if (item.type === 'opamp') {
      const id = language === 'id';
      rows.push([id ? 'Daya keluaran' : 'Output power', quantity(values?.power, 'W')]);
      if (item.opampModel === 'rail') rows.push(
        [id ? 'Arus rel positif' : 'Positive rail current', quantity(values?.supplyCurrent, 'A')],
        [id ? 'Daya catu' : 'Supply power', quantity(values?.supplyPower, 'W')],
        [id ? 'Disipasi internal' : 'Internal dissipation', quantity(values?.dissipation, 'W')]
      );
    }
    if (logicTypes.includes(item.type)) {
      rows.push([ic.inputA, bit(values?.inputA)]);
      if (item.type !== 'not') rows.push([ic.inputB, bit(values?.inputB)]);
    }
    return rows;
  }
  const transistor = item.type === 'npn' || item.type === 'pnp';
  const fet = item.type === 'mosfet';
  const relay = item.type === 'relay';
  const labels = transistor ? { voltage: t.collectorVoltage, current: t.collectorCurrent }
    : fet ? { voltage: mg.drainVoltage, current: mg.drainCurrent, gateVoltage: mg.gateVoltage }
      : relay ? { voltage: mg.coilVoltage, current: mg.coilCurrent, contactCurrent: mg.contactCurrent } : {};
  const metrics = [['voltage', 'V'], ['current', 'A'], ['power', 'W']];
  if (transistor) metrics.push(['baseVoltage', 'V'], ['baseCurrent', 'A'], ['emitterCurrent', 'A']);
  if (fet) metrics.push(['gateVoltage', 'V']);
  if (relay) metrics.push(['contactCurrent', 'A']);
  const rows = metrics.map(([key, unit]) => [labels[key] ?? t[key], quantity(values?.[key], unit)]);
  if (transistor || ['led', 'diode', 'zener'].includes(item.type)) {
    const region = item.type === 'led' && values?.region ? values.region === 'forward' ? t.ledLit : t.ledDark : t.regions[values?.region];
    rows.push([t.operatingRegion, region ?? '—']);
  }
  if (fet) rows.push([t.operatingRegion, mg.regions[values?.region] ?? '—']);
  if (relay) rows.push([mg.contact, values?.position && values.current !== null ? `COM–${values.position.toUpperCase()}` : '—']);
  return rows;
}

function setPosition(item, position) {
  if (!item || item.position === position) return;
  change(() => { item.position = position; }, { marker: `${item.id} · ${loadPathLabel(position)}` });
}

function setSwitch(item, closed) {
  if (!item || item.closed === closed) return;
  change(() => { item.closed = closed; }, { marker: `${item.id} · ${closed ? t.closed : t.opened}` });
}

function generatorEditor(item) {
  const form = element('form', undefined, { className: 'generator-form' });
  const waveform = element('select');
  const wrapped = (label, control) => {
    const field = element('label', label);
    field.append(control);
    form.append(field);
    return field;
  };
  waveform.id = 'generator-waveform';
  waveform.append(...waveforms.map(value => new Option(sc[value], value, false, item.signal.waveform === value)));
  wrapped(sc.waveform, waveform);
  const controls = {};
  let dutyField;
  for (const [key, [min, max]] of Object.entries(signalLimits)) {
    const input = element('input', undefined, { id: `generator-${key}`, type: 'number', min, max, step: 'any', value: item.signal[key], required: true });
    const field = wrapped(key === 'frequency' ? `${sc.frequency} (Hz)` : sc[key], input);
    if (key === 'duty') dutyField = field;
    controls[key] = input;
  }
  const updateDuty = () => { dutyField.hidden = controls.duty.disabled = waveform.value !== 'square'; };
  updateDuty();
  waveform.addEventListener('change', updateDuty);
  const submit = element('button', t.applied, { type: 'submit', className: 'lab-button', id: 'generator-apply' });
  form.append(submit);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const signal = { waveform: waveform.value, ...Object.fromEntries(Object.entries(controls).map(([key, field]) => [key, field.valueAsNumber])) };
    if (signal.waveform !== 'square') signal.duty = item.signal.duty;
    if (!validSignal(signal)) return;
    change(() => { item.signal = signal; });
    $('#generator-apply')?.focus({ preventScroll: true });
  });
  return form;
}

function magneticEditor(item) {
  const form = element('form', undefined, { className: 'magnetic-form' });
  const add = (label, field) => {
    const wrapper = element('label', label);
    wrapper.append(field);
    form.append(wrapper);
  };
  let scale = item.henries < .001 ? 1e6 : item.henries < 1 ? 1000 : 1;
  const units = element('select', undefined, { id: 'magnetic-unit' });
  for (const [value, name] of [[1, 'H'], [1000, 'mH'], [1e6,'µH']]) units.add(new Option(name, value, false, value === scale));
  const input = (id, [min, max], value) => element('input', undefined, { id, type: 'number', min, max, step: 'any', value, required: true });
  const inductance = input('magnetic-henries', inductanceLimits.map(value => value * scale), item.henries * scale);
  add(mg.henries, inductance);
  add(mg.inductanceUnit, units);
  units.addEventListener('change', () => {
    const oldValue = inductance.valueAsNumber / scale;
    scale = Number(units.value);
    [inductance.min, inductance.max] = inductanceLimits.map(value => value * scale);
    if (Number.isFinite(oldValue)) inductance.valueAsNumber = oldValue * scale;
  });
  const fields = {};
  if (item.type === 'relay') {
    for (const [key, bounds, multiplier, unit] of [
      ['coilOhms', coilResistanceLimits, 1, 'Ω'], ['pickup', coilCurrentLimits, 1000, 'mA'], ['dropout', coilCurrentLimits, 1000, 'mA']
    ]) {
      fields[key] = input(`magnetic-${key}`, bounds.map(value => value * multiplier), item[key] * multiplier);
      add(`${mg[key]} (${unit})`, fields[key]);
    }
  }
  form.append(element('button', t.applied, { id: 'magnetic-apply', type: 'submit', className: 'lab-button' }));
  if (fields.dropout) form.addEventListener('input', () => fields.dropout.setCustomValidity(''));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const henries = inductance.valueAsNumber / scale;
    if (!inductanceValid(henries)) return;
    const settings = fields.dropout ? {
      henries, coilOhms: fields.coilOhms.valueAsNumber, pickup: fields.pickup.valueAsNumber / 1000, dropout: fields.dropout.valueAsNumber / 1000
    } : { henries };
    if (fields.dropout && !coilValid(settings)) {
      fields.dropout.setCustomValidity(mg.invalidCoil);
      fields.dropout.reportValidity();
      return;
    }
    change(() => Object.assign(item, settings));
    $('#magnetic-apply')?.focus({ preventScroll: true });
  });
  return form;
}

function voltageEditor(item) {
  const zener = item.type === 'zener';
  const field = zener ? 'zenerVolts' : 'volts';
  const validator = zener ? zenerVoltageValid : dcVoltageValid;
  const id = zener ? 'zener-voltage' : 'source-voltage';
  const form = element('form', undefined, { className: 'resistance-form' });
  const label = element('label', zener ? bjt.zener : bjt.source, { htmlFor: id });
  const input = element('input', undefined, { id, value: String(item[field]), inputMode: 'decimal', required: true });
  const fields = element('div', undefined, { className: 'resistance-fields' });
  fields.append(input, element('span', 'V'), element('button', t.applied, { type: 'submit', className: 'lab-button' }));
  form.append(label, fields);
  input.addEventListener('input', () => input.setCustomValidity(''));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const raw = input.value.trim().replace(',', '.');
    const value = /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw) ? Number(raw) : NaN;
    if (!validator(value)) { input.setCustomValidity(zener ? bjt.invalidZener : bjt.invalidDC); input.reportValidity(); return; }
    change(() => { item[field] = value; });
    $(`#${id}`)?.focus();
  });
  return form;
}

function focusTerminal(key) {
  const point = layout(state.circuit).get(key);
  if (!point) return;
  workspace.revealCanvas();
  requestAnimationFrame(() => {
    const width = Math.max(100, board.clientWidth * .95);
    const height = Math.max(80, board.clientHeight * .95);
    state.camera = { x: point.x - width/2, y: point.y - height/2, width, height };
    setCameraView(board, state.camera);
    board.querySelector(`[data-pin="${CSS.escape(key)}"]`)?.focus({preventScroll:true});
  });
}

function renderConnections() {
  const c = state.circuit, plan = wirePaths(c), id = language === 'id';
  const container = $('#deck-diagnostics');
  if (!container) return;
  let details = $('#net-list');
  if (!details) {
    details = element('details', undefined, {id:'net-list', className:'net-inspector'});
    container.append(details);
  }
  const connected = new Set(c.wires.flatMap(w => [w.a,w.b]));
  const free = [...plan.byPin.keys()].filter(k => !connected.has(k));
  const summary = element('summary', (id ? 'Koneksi dan titik ukur' : 'Nets and test points') + ' · ' + plan.nets.length);
  details.replaceChildren(summary);
  if (free.length) details.append(element('p', (id ? 'Terminal bebas, periksa apakah disengaja. ' : 'Unwired, check if intentional. ') + free.join(', ')));
  if (plan.conflicts.length) details.append(element('p', id ? 'Jalur putus-putus terlalu rapat. Pindahkan komponen.' : 'Dashed traces have insufficient clearance. Move the parts apart.'));
  if (!details.open) {
    details.ontoggle = () => { if (details.open) renderConnections(); };
    return;
  }
  for (const net of plan.nets) {
    const row = element('div',undefined,{className:'detail-actions'});
    const first = net.wires[0];
    row.append(first ? button(net.name, () => {
      state.selection = {kind:'wire',id:first}; render(); workspace.inspect();
    }) : element('strong',net.name));
    for (const k of net.pins) {
      const label = [k,c.testPoints?.[k]].filter(Boolean).join(' · ');
      row.append(button(label, () => {
        if (activeMeterLead() || activeScopeLead() || state.tool?.startsWith('probe') || state.tool === 'wire') choosePin(k);
        focusTerminal(k);
      }));
    }
    details.append(row);
  }
}

function netInspector(pane, item) {
  const id = language === 'id', c = state.circuit;
  const plan = wirePaths(c);
  const net = plan.byPin.get(item.a);
  const header = element('h4', net.name + (net.ground ? ' · GND' : ''));
  const details = element('details', undefined, { className: 'net-inspector' });
  const terminal = element('select', undefined, { 'aria-label': id ? 'Titik ukur' : 'Test point' });
  const name = element('input', undefined, { maxLength: 24, value: net.labelKey ? net.name : '' });
  const point = element('input', undefined, { maxLength: 24, placeholder: 'TP1' });
  for (const key of net.pins) terminal.append(element('option', key, { value: key }));
  terminal.value = net.anchor;
  const loadPoint = () => { point.value = c.testPoints?.[terminal.value] ?? ''; };
  terminal.addEventListener('change', loadPoint);
  loadPoint();
  const field = (text, input) => {
    const label = element('label', text);
    label.append(input);
    return label;
  };
  const apply = button(id ? 'Terapkan nama' : 'Apply labels', () => {
    const values = [name.value.trim(), point.value.trim()];
    if (values.some(v => v && !/^[\p{L}\p{N} ._+\-/#]{1,24}$/u.test(v))) {
      announce(id ? 'Gunakan huruf, angka dan tanda sederhana.' : 'Use letters, numbers and simple punctuation.');
      return;
    }
    change(() => {
      c.netLabels ??= {};
      c.testPoints ??= {};
      for (const key of net.pins) delete c.netLabels[key];
      if (values[0]) c.netLabels[net.anchor] = values[0];
      if (values[1]) c.testPoints[terminal.value] = values[1];
      else delete c.testPoints[terminal.value];
    }, { recalc: false });
  });
  details.append(element('summary', id ? 'Nama net dan titik ukur' : 'Net and test point labels'),
    field(id ? 'Nama net' : 'Net name', name), field(id ? 'Terminal' : 'Terminal', terminal),
    field(id ? 'Penanda TP' : 'TP label', point), apply);
  pane.append(header, element('p', net.pins.join(' · '), {className:'dim'}), details);
}

function renderInspector() {
  const pane = $('#component-detail');
  const item = selectedItem();
  if (troubleshooting) {
    const nominal = item?.type === 'resistor' ? quantity(item.ohms, 'Ω') : item?.type === 'battery' ? quantity(item.volts ?? 12, 'V') : '';
    pane.replaceChildren(element('p', item ? [item.id, t[item.type], nominal].filter(Boolean).join(' · ') : s.partHint, { className: 'dim' }));
    return;
  }
  if (!item) { pane.replaceChildren(element('p', t.noSelection, { className: 'dim' })); return; }
  const kind = state.selection.kind;
  const name = kind === 'component' ? `${item.id} · ${t[item.type]}` : kind === 'wire' ? t.wire : t.junction;
  const title = element('h3', name);
  const actions = element('div', undefined, { className: 'detail-actions' });
  const remove = button(t.remove, removeSelection);
  remove.classList.add('danger');
  if (kind === 'component') actions.append(
    button(language === 'id' ? 'Fokus komponen' : 'Focus part', () => focusTerminal(item.id + ':' + types[item.type][0])),
    button(t.rotate, () => change(() => { item.rotation = (item.rotation + 90) % 360; }, { recalc: false })),
    button(language === 'id' ? 'Pindahkan' : 'Move', moveSelection)
  );
  if (kind === 'component' && Object.hasOwn(boards, item.type)) actions.append(button(sk.edit, () => {
    sketchBoardId = item.id;
    renderSketch();
    $('#sketch-editor-details').open = true;
    workspace.openDeck('sketch');
    $('#sketch-source').focus({ preventScroll: true });
  }));
  if (kind === 'wire') actions.append(button(t.branch, () => splitWire(item.id, null)));
  actions.append(remove);
  pane.replaceChildren(title);
  if (kind === 'component' && ['battery', 'zener'].includes(item.type)) pane.append(voltageEditor(item));
  if (kind === 'component' && item.type === 'zener') pane.append(element('p', bjt.zenerModel, { className: 'dim' }));
  if (kind === 'component' && item.type === 'resistor') {
    const form = element('form', undefined, { className: 'resistance-form' });
    const label = element('label', t.resistance, { htmlFor: 'resistance-value' });
    const multiplier = item.ohms >= 1e6 ? 1e6 : item.ohms >= 1e3 ? 1e3 : 1;
    const input = element('input', undefined, { id: 'resistance-value', value: String(item.ohms / multiplier), inputMode: 'decimal', required: true });
    const units = element('select');
    units.setAttribute('aria-label', 'Ω / kΩ / MΩ');
    for (const [value, text] of [[1, 'Ω'], [1e3, 'kΩ'], [1e6, 'MΩ']]) units.append(new Option(text, value, false, multiplier === value));
    const apply = element('button', t.applied, { type: 'submit', className: 'lab-button' });
    const fields = element('div', undefined, { className: 'resistance-fields' });
    fields.append(input, units, apply);
    form.append(label, fields);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const value = input.value.trim().replace(',', '.');
      const ohms = /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) ? Number(value) * Number(units.value) : NaN;
      if (!resistanceValid(ohms)) { input.setCustomValidity(t.invalidResistance); input.reportValidity(); return; }
      change(() => { item.ohms = ohms; });
      $('#resistance-value')?.focus();
    });
    input.addEventListener('input', () => input.setCustomValidity(''));
    units.addEventListener('change', () => input.setCustomValidity(''));
    pane.append(form);
  }
  if (kind === 'component' && item.type === 'switch') {
    const toggle = button(`${t.toggleSwitch} · ${item.closed ? t.closed : t.opened}`, () => setSwitch(item, !item.closed));
    toggle.setAttribute('aria-pressed', String(item.closed));
    pane.append(toggle);
  }
  if (kind === 'component' && item.type === 'capacitor') {
    const form = element('form', undefined, { className: 'resistance-form' });
    const label = element('label', tr.capacitance.replace(' (µF)',''), { htmlFor: 'capacitance-value' });
    const scale=item.microfarads<.001?1e6:item.microfarads<1?1000:1;
    const units=element('select',undefined,{id:'capacitance-unit'});
    units.setAttribute('aria-label',language==='id'?'Satuan kapasitansi':'Capacitance unit');
    for(const [v,name] of [[1,'µF'],[1000,'nF'],[1e6,'pF']])units.add(new Option(name,v,false,v===scale));
    const input = element('input', undefined, { id: 'capacitance-value', value: String(item.microfarads*scale), inputMode: 'decimal', required: true });
    const fields = element('div', undefined, { className: 'resistance-fields' });
    fields.append(input, units, element('button', t.applied, { type: 'submit', className: 'lab-button' }));
    form.append(label, fields);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const value = input.value.trim().replace(',', '.');
      const microfarads = /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) ? Number(value)/Number(units.value) : NaN;
      if (!capacitanceValid(microfarads)) { input.setCustomValidity(tr.invalidCapacitance); input.reportValidity(); return; }
      change(() => { item.microfarads = microfarads; });
      $('#capacitance-value')?.focus();
    });
    units.addEventListener('change',()=>input.setCustomValidity(''));
    input.addEventListener('input', () => input.setCustomValidity(''));
    pane.append(form);
  }
  if (kind === 'component' && item.type === 'changeover') {
    const positions = element('div', undefined, { className: 'tool-group' });
    positions.setAttribute('role', 'group');
    positions.setAttribute('aria-label', tr.switchPosition);
    for (const position of changeoverPositions) {
      const control = button(loadPathLabel(position), () => { setPosition(item, position); $(`[data-inspector-position=${position}]`)?.focus(); });
      control.dataset.inspectorPosition = position;
      control.setAttribute('aria-pressed', String(item.position === position));
      positions.append(control);
    }
    pane.append(positions);
  }
  if (kind === 'component' && item.type === 'generator') pane.append(generatorEditor(item));
  if (kind === 'component' && magneticTypes.includes(item.type)) pane.append(magneticEditor(item));
  if (kind === 'component' && item.type === 'mosfet') {
    pane.append(element('p', mg.model.replace('{threshold}', quantity(mosfet.threshold, 'V')).replace('{resistance}', `${eventFormat.format(mosfet.onResistance)} Ω`), { className: 'dim' }));
  }
  if (kind === 'component' && item.type === 'regulator') {
    pane.append(element('p', power.model, { className: 'dim' }));
  } else if (kind === 'component' && integratedTypes.includes(item.type)) {
    if (item.type === 'opamp') {
      const id = language === 'id', rail = item.opampModel === 'rail';
      const selector = element('select',undefined,{id:'opamp-model'});
      selector.append(element('option',id ? 'Ideal · penguatan' : 'Ideal · gain',{value:'ideal'}),
        element('option',id ? 'Dengan catu dan batas arus' : 'Supply and current limits',{value:'rail'}));
      selector.value = rail ? 'rail' : 'ideal';
      selector.addEventListener('change', () => change(() => {item.opampModel = selector.value;}));
      const label = element('label',id ? 'Model op-amp' : 'Op-amp model',{htmlFor:'opamp-model'});
      pane.append(label,selector,element('p',rail
        ? (id ? 'Model generik. Arus diam 1 mA, batas ±40 mA, jarak rel 0,2 V, keluaran 2 Ω, pole 1 Hz dan gain DC 100.000.'
          : 'Generic model. 1 mA idle, ±40 mA limit, 0.2 V rail headroom, 2 Ω output, 1 Hz pole and 100,000 DC gain.')
        : (id ? 'Keluaran ideal. Arus catu, panas dan efisiensi tidak dapat disimpulkan.'
          : 'Ideal output. Supply current, heat and efficiency cannot be inferred.'),{className:'dim'}));
    }
    const [low, high] = supplyRanges[item.type] ?? supplyRanges.logic;
    pane.append(element('p', `${ic.supply} ${eventFormat.format(low)}–${eventFormat.format(high)} V`, { className: 'dim' }));
  }
  if (kind === 'wire') {
    pane.append(element('p', `${item.a} ↔ ${item.b}`, { className: 'dim' }));
    netInspector(pane, item);
  }
  if (state.result) {
    const readings = element('dl', undefined, { className: 'readings' });
    if (kind === 'wire' && state.result.wireCurrents.get(item.id) === null) pane.append(element('p', t.currentHelp, { className: 'dim' }));
    for (const [label, reading] of measurements(item, kind)) readings.append(element('dt', label), element('dd', reading));
    pane.append(readings);
  } else pane.append(element('p', t.noValues, { className: 'dim' }));
  pane.append(actions);
}

function renderProbe() {
  const { p, n } = state.circuit.probe;
  $('#probe-positive').textContent = p ?? t.unset;
  $('#probe-negative').textContent = n ?? t.groundRef;
  $('#probe-value').textContent = quantity(state.result?.probe, 'V');
  $('#probe-note').textContent = p === null ? t.noProbe : state.result && state.result.probe === null ? t.indeterminate : '';
}

function meterText(id, text) {
  const target = $(`#${id}`);
  if (target.textContent !== text) target.textContent = text;
}

function renderMeter() {
  const { mode, port, red, black } = state.circuit.meter ?? emptyMeter();
  const attached = Number(red !== null) + Number(black !== null);
  const reading = state.result?.meter;
  const status = port !== meterPort(mode) ? 'wrong-port'
    : reading?.status ?? (state.solveError ? 'indeterminate' : state.result ? 'missing-probes' : 'paused');
  const requiredPort = meterPort(mode) === 'amp' ? 'A/mA' : 'V/Ω';
  const openStatus = { continuity: 'openContinuity', diode: 'openDiode' };
  const message = status === 'open' ? openStatus[mode] ?? status : status;
  const statusMessage = (m.status[message] ?? '').replace('{port}', requiredPort);
  const summary = $('#meter-summary');
  summary.hidden = !state.meterOpen && !attached;
  summary.dataset.status = status;
  const playing = mode === 'continuity' && status === 'connected' && state.soundEnabled && !document.hidden;
  summary.dataset.sounding = String(buzzer.update(playing));
  const connectedAsBranch = mode === 'current' && port === 'amp' && attached === 2;
  if (!troubleshooting) {
    if (!$('#meter-context')) summary.append(element('span',undefined,{id:'meter-context'}));
    const instant = ['voltage','current'].includes(mode) && isTransient();
    const held = instant && state.simulation !== 'running';
    const portName = port === 'amp' ? 'A/mA' : 'V/Ω';
    const kind = held ? (language === 'id' ? 'Ditahan' : 'Held') : instant ? (language === 'id' ? 'Sesaat' : 'Instant') : '';
    meterText('meter-context', [portName, [red ?? '—',black ?? '—'].join(' ↔ '),kind].filter(Boolean).join(' · '));
  }
  meterText('meter-connection', connectedAsBranch ? m.branch : m.attachment(attached, m.modes[mode]));
  meterText('meter-value', status === 'open' ? 'OL' : formatMeterValue(reading?.value, mode, language));
  meterText('meter-status', statusMessage);
  if (troubleshooting) {
    $('#meter-panel').hidden = !state.meterOpen;
    $('[data-action=meter-toggle]').setAttribute('aria-expanded', String(state.meterOpen));
  }
  $('#meter-mode').value = mode;
  $('#meter-port').value = port;
  const sound = $('[data-action=meter-sound]');
  sound.hidden = mode !== 'continuity';
  sound.setAttribute('aria-pressed', String(state.soundEnabled));
  $('#meter-audio-error').hidden = mode !== 'continuity' || !state.soundUnavailable;
  for (const [lead, point] of [['red', red], ['black', black]]) {
    meterText(`meter-${lead}-point`, `${m[lead]} · ${point ?? t.unset}`);
    $(`[data-action=meter-remove-${lead}]`).disabled = point === null;
  }
  meterText('meter-help', m.help[mode]);
  const lead = activeMeterLead();
  meterText('meter-placement', lead ? m.picking(lead) : '');
  if (!troubleshooting) meterText('meter-fold-status', lead ? m.active(lead) : m.attachment(attached, m.modes[mode]));
}

function setMeter(key, value, nextTool = null) {
  const meter = state.circuit.meter ?? emptyMeter();
  if (meter[key] === value) {
    if (activeMeterLead()) { state.tool = nextTool; render(); }
    return;
  }
  change(() => {
    state.circuit.meter = { ...meter, [key]: value };
    if (activeMeterLead()) state.tool = nextTool;
  });
  mission?.updateMeter();
}

let audioRequest = 0;
async function toggleBuzzer() {
  const request = ++audioRequest;
  state.soundUnavailable = false;
  state.soundEnabled = !state.soundEnabled;
  renderMeter();
  if (!state.soundEnabled) return;
  // Resume Web Audio within the explicit interaction that enables the buzzer.
  const enabled = await buzzer.enable();
  if (request !== audioRequest) return;
  state.soundEnabled = enabled;
  state.soundUnavailable = !enabled;
  renderMeter();
}

function renderStatus() {
  const { warnings = [] } = state.result ?? {};
  const passive = ['continuity','resistance','diode'].includes(state.circuit.meter?.mode)
    && !state.circuit.components.some(c => ['battery','generator','rechargeable','solar-panel','uno','esp32'].includes(c.type));
  const warning = warnings.some(({ code }) => !(code === 'ground' && passive)
    && !(code === 'floating' && state.circuit.components.some(item => item.type === 'relay')));
  const status = state.solveError || warning ? 'invalid' : state.simulation;
  const badge = $('#simulation-state');
  badge.dataset.state = status;
  meterText('simulation-state', !troubleshooting && status === 'stopped' ? tr.paused : t[status]);
  const messages = $('#simulation-messages');
  const hint = state.simulation === 'running' ? t.valid : isTransient() ? tr.pausedHint : t.startHint;
  const signature = JSON.stringify([state.solveError, warnings, hint, passive]);
  if (messages.dataset.signature === signature) return;
  messages.dataset.signature = signature;
  messages.replaceChildren();
  if (state.solveError) messages.append(element('p', t.simulationError));
  else if (warnings.length) {
    const list = element('ul');
    for (const warning of warnings) {
      const message = warning.code === 'opamp-limit'
        ? (language === 'id' ? '{id} mencapai batas keluaran ±40 mA.' : '{id} reached the ±40 mA output limit.')
        : warning.code === 'integration-limit'
        ? (language === 'id' ? 'Resolusi atau anggaran simulasi tidak cukup. Waktu dan hasil dipertahankan. Perkecil interval atau frekuensi.' :
          'Simulation resolution or work limit reached. Time and readings are unchanged. Reduce the interval or frequency.')
        : warning.code === 'integration-cancelled' ? (language === 'id' ? 'Simulasi dibatalkan.' : 'Simulation cancelled.')
        : warning.code === 'ground' && passive
        ? (language === 'id' ? 'Tanpa ground, tegangan absolut tidak tersedia. Pengukuran pasif antarterminal tetap dapat dilakukan.'
          : 'Without ground, absolute voltage is unavailable. Passive measurements between terminals remain available.')
        : t[warning.code === 'ground' ? 'groundWarning' : warning.code] ??
        solarStrings[language].diagnostics[warning.code] ?? t.simulationError;
      const row = element('li', message.replace('{id}', warning.id ?? '').replace('{count}', warning.count ?? ''));
      if (!troubleshooting && state.circuit.components.some(item => item.id === warning.id)) {
        row.append(' ', button(language === 'id' ? `Lihat ${warning.id}` : `Show ${warning.id}`, () => {
          state.selection = { kind: 'component', id: warning.id };
          render();
          workspace.inspect();
          board.querySelector(`[data-component="${CSS.escape(warning.id)}"]`)?.focus({ preventScroll: true });
        }));
      }
      list.append(row);
    }
    messages.append(list);
  } else messages.append(element('p', hint));
}

function update(recalc = true, marker = null, restored = null) {
  if (recalc) reportSimulation(marker, restored);
  render();
  syncTimer();
}

function remember(before) {
  state.past.push(before);
  if (state.past.length > 80) state.past.shift();
  state.future = [];
}

function change(mutate, { recalc = true, marker = null, trackDraft = true } = {}) {
  const wasTransient = isTransient();
  const wasSolar = hasSolarCharge(state.circuit);
  const before = troubleshooting ? null : record();
  if (mutate() === false) return false;
  if ((wasTransient && !isTransient()) || (wasSolar && !hasSolarCharge(state.circuit))) transient = new TransientRun();
  if (before) {
    remember(before);
    if (trackDraft) { state.dirty = true; storeDraft(); }
  }
  update(recalc, marker);
  return true;
}

function restore(from, to) {
  if (!from.length) return;
  to.push(record());
  const { storedState, ...previous } = from.pop();
  const code = circuit => circuit.components.filter(item => Object.hasOwn(boards, item.type)).map(({ id, sketch }) => [id, sketch]);
  if (JSON.stringify(code(state.circuit)) !== JSON.stringify(code(previous.circuit))) {
    drafts.clear();
    transient = new TransientRun();
    if (usesTime(previous.circuit)) state.simulation = 'ready';
  }
  if (state.circuit.id !== previous.circuit.id) {
    state.camera = circuitBounds(previous.circuit);
    transient = new TransientRun();
    if (usesTime(previous.circuit)) state.simulation = 'ready';
  }
  Object.assign(state, previous, { selection: null, pending: null, tool: null });
  if (state.dirty || recovery?.circuit.id === state.circuit.id) storeDraft();
  update(true, null, storedState);
}

function chooseTool(tool) {
  state.tool = state.tool === tool ? null : tool;
  state.pending = null;
  render();
}

function load(circuit, lesson = null, meterOpen = Boolean(circuit.meter), simulation = 'ready', recovered = null, saved = false) {
  entryVisible = false;
  savedDocument = saved ? circuit.id : null;
  change(() => {
    drafts.clear();
    transient = new TransientRun();
    solarSpeed = 60;
    Object.assign(state, { circuit, lesson, meterOpen, scopeOpen: recovered?.scopeOpen ?? Boolean(circuit.scope), selection: null, pending: null, tool: null, camera: circuitBounds(circuit), simulation, dirty: Boolean(recovered) });
  }, { trackDraft: false });
}

function removeSelection() {
  if (!state.selection) return;
  const { kind, id } = state.selection;
  change(() => { erase(state.circuit, kind, id); state.selection = null; state.pending = null; });
  announce(t.removed);
}

function moveSelection() {
  if (state.selection?.kind !== 'component') return;
  state.tool = 'move-selection';
  state.pending = null;
  if (compactPointer.matches) workspace.closeProperties();
  render();
  workspace.revealCanvas();
}

function choosePin(key) {
  const lead = activeMeterLead();
  if (lead) { setMeter(lead, key, state.tool === 'meter-pair-red' ? 'meter-pair-black' : null); return; }
  const scope = activeScopeLead();
  if (scope) { setScopeProbe(scope, key); return; }
  if (troubleshooting) return;
  if (state.tool === 'probe-p' || state.tool === 'probe-n') {
    const sign = state.tool === 'probe-p' ? 'p' : 'n';
    change(() => { state.circuit.probe[sign] = key; state.tool = null; });
    return;
  }
  if (state.tool === 'pan') return;
  if (state.pending === key) {
    state.pending = null;
    if (key.startsWith('@')) state.selection = { kind: 'junction', id: key.slice(1) };
    render();
  } else if (!state.pending) {
    state.pending = key;
    state.tool = 'wire';
    if (key.startsWith('@')) state.selection = { kind: 'junction', id: key.slice(1) };
    render();
  } else {
    const a = state.pending;
    if (!change(() => {
      if (!wire(state.circuit, a, key)) return false;
      state.selection = { kind: 'wire', id: state.circuit.wires.at(-1).id };
      state.pending = null;
      return true;
    })) { announce(t.duplicateWire); return; }
    announce(t.linked);
  }
}

function setScopeProbe(lead, key) {
  if (state.circuit.scope[lead] === key) { state.tool = null; render(); return; }
  change(() => { state.circuit.scope[lead] = key; state.tool = null; });
}

function selectWire(id, point, chosen = false) {
  if (troubleshooting) return;
  if (state.tool === 'pan') return;
  if (!chosen && point && !activeMeterLead() && !activeScopeLead() && !state.tool?.startsWith('probe')) {
    const {paths,byPin} = wirePaths(state.circuit);
    const scale = board.getScreenCTM().a;
    const near = state.circuit.wires.filter(w => {
      const p = closestPoint(paths.get(w.id),point);
      return p && Math.hypot(point.x-p.x, point.y-p.y)*scale <= (compactPointer.matches ? 8 : 4);
    });
    // SVG hit targets overlap. Use the visible centreline, not paint order.
    if (near.length === 1) id = near[0].id;
    if (near.length > 1) {
      const dialog = $('#terminal-dialog'), title = $('#terminal-title');
      const saved = title.textContent;
      title.textContent = language === 'id' ? 'Pilih kabel' : 'Choose wire';
      dialog.addEventListener('close',()=>{title.textContent=saved;},{once:true});
      $('#terminal-options').replaceChildren(...near.map(w => button(
        `${byPin.get(w.a).name} · ${w.a} ↔ ${w.b}`, () => {dialog.close(); selectWire(w.id,point,true);}
      )));
      dialog.showModal();
      return;
    }
  }
  if (state.pending) { splitWire(id, point); return; }
  if (activeMeterLead() || activeScopeLead() || state.tool?.startsWith('probe')) return;
  state.selection = { kind: 'wire', id };
  render();
}

function splitWire(id, point) {
  const circuit = state.circuit;
  const existing = circuit.wires.find(w => w.id === id);
  if (!existing || circuit.junctions.length >= 300 || circuit.wires.length > (state.pending ? 998 : 999)) { announce(t.limit); return; }
  const points = layout(circuit);
  const a = points.get(existing.a), b = points.get(existing.b);
  const line = wirePaths(circuit, points).paths.get(id);
  const center = point ?? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const location = closestPoint(line, center);
  const near = (point, target) => Math.hypot(point.x - target.x, point.y - target.y) < 8;
  const end = near(location, a) ? existing.a : near(location, b) ? existing.b : null;
  if (end && state.pending) { choosePin(end); return; }
  if (end) {
    const [p, q] = line.slice(0, -1).map((start, i) => [start, line[i + 1]]).sort(([l, r], [s, v]) => Math.hypot(s.x - v.x, s.y - v.y) - Math.hypot(l.x - r.x, l.y - r.y))[0];
    location.x = (p.x + q.x) / 2;
    location.y = (p.y + q.y) / 2;
  }
  const junction = { id: uid(), ...location };
  const key = junctionKey(junction.id);
  change(() => {
    circuit.junctions.push(junction);
    erase(circuit, 'wire', id);
    wire(circuit, existing.a, key);
    wire(circuit, key, existing.b);
    if (state.pending && state.pending !== existing.a && state.pending !== existing.b) wire(circuit, state.pending, key);
    state.pending = null;
    state.selection = { kind: 'junction', id: junction.id };
  });
}

function world(clientX, clientY) {
  return new DOMPoint(clientX, clientY).matrixTransform(board.getScreenCTM().inverse());
}
const clampPosition = value => Math.max(-100000, Math.min(100000, value));
const snap = value => clampPosition(Math.round(value / 10) * 10);

function place(point) {
  if (state.circuit.components.length >= 200) { announce(t.limit); return; }
  if (Object.hasOwn(boards, state.tool)
    && state.circuit.components.filter(item => Object.hasOwn(boards, item.type)).length >= boardLimit) { announce(sk.limit); return; }
  change(() => {
    const item = part(state.circuit, state.tool, snap(point.x), snap(point.y));
    state.circuit.components.push(item);
    state.selection = { kind: 'component', id: item.id };
    state.tool = null;
  });
  announce(t.placed);
}

let gesture = null;
let ignoreClick = false;
let frame = 0;
let pinch = null;
const touchPoints = new Map();
function queueDraw() {
  if (!frame) frame = requestAnimationFrame(() => { frame = 0; draw(); });
}
board.addEventListener('pointerdown', event => {
  if (!troubleshooting && event.pointerType === 'touch') {
    touchPoints.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (touchPoints.size === 2 && !pinch) {
      const [a, b] = touchPoints.values();
      if (gesture?.component && gesture.active) Object.assign(gesture.component, { x: gesture.originalX, y: gesture.originalY });
      if (gesture?.active) state.camera = gesture.camera;
      gesture = null;
      draw();
      const center = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      pinch = { center, anchor: world(center.x, center.y), separation: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
        camera: { ...state.camera }, scale: board.getScreenCTM().a, pointers: [...touchPoints.keys()] };
      for (const id of pinch.pointers) board.setPointerCapture(id);
      ignoreClick = true;
      return;
    }
  }
  if (!event.isPrimary || ![0, 1].includes(event.button)) return;
  if (state.tool === 'move-selection') return;
  const moving = event.target.closest('[data-component]');
  const panning = event.button === 1 || state.tool === 'pan';
  if (troubleshooting && !panning) return;
  if (!panning && (!moving || state.pending || activeMeterLead() || activeScopeLead() || state.tool?.startsWith('probe'))) return;
  const component = panning ? null : state.circuit.components.find(c => c.id === moving.dataset.component);
  const transform = board.getScreenCTM();
  gesture = { component, x: event.clientX, y: event.clientY, camera: { ...state.camera }, scale: transform.a, active: false, id: event.pointerId };
  if (component) Object.assign(gesture, { before: record(), originalX: component.x, originalY: component.y });
});
board.addEventListener('pointermove', event => {
  if (touchPoints.has(event.pointerId)) touchPoints.set(event.pointerId, { x: event.clientX, y: event.clientY });
  if (pinch) {
    const [a, b] = pinch.pointers.map(id => touchPoints.get(id));
    if (!a || !b) return;
    const { center, anchor, camera, scale, separation } = pinch;
    const fraction = separation / Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
    const ratio = Math.max(110 / camera.width, Math.min(380000 / camera.width, fraction));
    state.camera = {
      x: anchor.x + (camera.x - anchor.x - ((a.x + b.x) / 2 - center.x) / scale) * ratio,
      y: anchor.y + (camera.y - anchor.y - ((a.y + b.y) / 2 - center.y) / scale) * ratio,
      width: camera.width * ratio, height: camera.height * ratio
    };
    queueDraw();
    return;
  }
  if (!gesture || gesture.id !== event.pointerId) return;
  const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
  if (!gesture.active && Math.hypot(dx, dy) < 6) return;
  if (!gesture.active) { board.setPointerCapture(event.pointerId); gesture.active = true; }
  if (gesture.component) {
    gesture.component.x = snap(gesture.originalX + dx / gesture.scale);
    gesture.component.y = snap(gesture.originalY + dy / gesture.scale);
    state.selection = { kind: 'component', id: gesture.component.id };
  } else {
    state.camera.x = gesture.camera.x - dx / gesture.scale;
    state.camera.y = gesture.camera.y - dy / gesture.scale;
  }
  queueDraw();
});
function endGesture(event, cancelled = false) {
  if (touchPoints.delete(event.pointerId) && pinch) {
    if (!touchPoints.size) {
      pinch = null;
      setTimeout(() => { ignoreClick = false; }, 0);
    }
    return;
  }
  if (!gesture || gesture.id !== event.pointerId) return;
  if (gesture.active) {
    if (cancelled) {
      state.camera = gesture.camera;
      if (gesture.component) Object.assign(gesture.component, { x: gesture.originalX, y: gesture.originalY });
    } else if (gesture.component && (gesture.component.x !== gesture.originalX || gesture.component.y !== gesture.originalY)) remember(gesture.before);
    ignoreClick = !cancelled;
    window.setTimeout(() => { ignoreClick = false; }, 0);
    render();
  }
  gesture = null;
}
window.addEventListener('pointerup', endGesture);
window.addEventListener('pointercancel', event => endGesture(event, true));

function activateBoard(target, point) {
  if (!troubleshooting && point && state.tool === 'move-selection') {
    const item = state.circuit.components.find(component => state.selection?.kind === 'component' && component.id === state.selection.id);
    if (item) change(() => { item.x = snap(point.x); item.y = snap(point.y); state.tool = null; });
    return;
  }
  const pin = target.closest('[data-pin]');
  const forgiving = !troubleshooting && compactPointer.matches && board.hasAttribute('data-picking-terminal');
  if (point && (pin || forgiving)) {
    const matrix = board.getScreenCTM();
    const scale = Math.hypot(matrix.a, matrix.b);
    const candidates = [...layout(state.circuit)].map(([key, position]) => ({
      key, distance: Math.hypot(point.x - position.x, point.y - position.y) * scale
    })).sort((a, b) => a.distance - b.distance);
    const [nearest, second] = candidates;
    if (nearest && (pin || nearest.distance <= 22)) {
      const ambiguous = forgiving && second?.distance <= 22 && (second.distance <= 4 || (nearest.distance > 3 && second.distance - nearest.distance < 5));
      if (ambiguous) chooseNearbyTerminal(candidates.filter(item => item.distance <= 22 && item.distance - nearest.distance < 5));
      else choosePin(nearest.key);
      return;
    }
  }
  if (pin) {
    choosePin(pin.dataset.pin);
    return;
  }
  const component = target.closest('[data-component]');
  if (component && state.tool !== 'pan') {
    state.selection = { kind: 'component', id: component.dataset.component };
    render();
    if (!state.tool) workspace?.inspect();
    return;
  }
  const connection = target.closest('[data-wire]');
  if (connection) { selectWire(connection.dataset.wire, point); return; }
  if (point && Object.hasOwn(types, state.tool)) place(point);
  else if (state.tool !== 'pan') { state.selection = null; state.pending = null; render(); }
}

function chooseNearbyTerminal(candidates) {
  const dialog = $('#terminal-dialog');
  $('#terminal-options').replaceChildren(...candidates.map(({ key }) => {
    const pin = board.querySelector(`[data-pin="${CSS.escape(key)}"]`);
    return button(pin.getAttribute('aria-label'), () => { dialog.close(); choosePin(key); });
  }));
  dialog.showModal();
}
board.addEventListener('click', event => {
  if (!ignoreClick) activateBoard(event.target, world(event.clientX, event.clientY));
});
if (!troubleshooting) {
  const contextMenu = $('#app-context');
  function showContext(target, x, y) {
    const component = target.closest('[data-component]');
    const link = target.closest('[data-wire]');
    if ((!component && !link) || state.pending || state.tool) return false;
    state.selection = component ? { kind: 'component', id: component.dataset.component } : { kind: 'wire', id: link.dataset.wire };
    render();
    contextMenu.querySelector('[data-context=move]').hidden = !component;
    if (!contextMenu.matches(':popover-open')) contextMenu.showPopover();
    const rect = contextMenu.getBoundingClientRect();
    contextMenu.style.left = `${Math.max(4, Math.min(innerWidth - rect.width - 5, x))}px`;
    contextMenu.style.top = `${Math.max(4, Math.min(innerHeight - rect.height - 5, y))}px`;
    contextMenu.querySelector('button').focus({ preventScroll: true });
    return true;
  }
  board.addEventListener('contextmenu', event => {
    if (showContext(event.target, event.clientX, event.clientY)) event.preventDefault();
  });
  board.addEventListener('keydown', event => {
    if (event.key !== 'ContextMenu' && !(event.shiftKey && event.key === 'F10')) return;
    const { left, bottom } = event.target.getBoundingClientRect();
    if (showContext(event.target, left, bottom)) event.preventDefault();
  });
  contextMenu.addEventListener('click', event => {
    const action = event.target.closest('button');
    if (!action) return;
    contextMenu.hidePopover();
    if (action.dataset.context === 'inspect') workspace.inspect();
    if (action.dataset.context === 'move') moveSelection();
  });
}
board.addEventListener('keydown', event => {
  if (!['Enter', ' '].includes(event.key) || event.target === board) return;
  event.preventDefault();
  const selector = ['pin', 'component', 'wire'].find(key => event.target.dataset[key]);
  const key = event.target.dataset[selector];
  const lead = activeMeterLead();
  const scope = activeScopeLead();
  activateBoard(event.target, null);
  if (lead && selector === 'pin') {
    if (state.tool === 'meter-pair-black') board.querySelector(`[data-pin="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
    else if (!$('#workspace-instruments')?.hidden) $(`[data-tool=meter-${lead === 'red' ? 'black' : 'red'}]`).focus({ preventScroll: true });
    else if (!troubleshooting) $('[data-meter-adjust]').focus({ preventScroll: true });
    return;
  }
  if (scope && selector === 'pin') {
    $(`[data-tool=scope-${scope}]`).focus({ preventScroll: true });
    return;
  }
  if (key) board.querySelector(`[data-${selector}="${CSS.escape(key)}"]`)?.focus();
});

function zoom(factor, anchor) {
  const c = state.camera;
  const size = Math.max(110, Math.min(380000, c.width * factor));
  if (size === c.width) return;
  const ratio = size / c.width;
  const center = anchor ?? { x: c.x + c.width / 2, y: c.y + c.height / 2 };
  state.camera = { x: center.x + (c.x - center.x) * ratio, y: center.y + (c.y - center.y) * ratio, width: size, height: c.height * ratio };
  setCameraView(board, state.camera);
}
board.addEventListener('wheel', event => {
  const mode = event.deltaMode;
  if (event.deltaY === 0) return;
  event.preventDefault();
  const unit = mode === WheelEvent.DOM_DELTA_LINE ? 16 : mode === WheelEvent.DOM_DELTA_PAGE ? board.clientHeight : 1;
  const steps = Math.max(-1, Math.min(1, event.deltaY * unit / 100));
  zoom(1.18 ** steps, world(event.clientX, event.clientY));
}, { passive: false });

const saveDialog = $('#save-dialog');
const openDialog = $('#open-dialog');
const importDialog = $('#import-dialog');
const exportDialog = $('#export-dialog');
const replaceDialog = $('#replace-dialog');
let toRename = null;
let afterSave = null;
let replacement = null;
let saveCopy = false;

function replaceCircuit(run) {
  if (!state.dirty) { run(); return; }
  replacement = run;
  replaceDialog.returnValue = 'stay';
  replaceDialog.showModal();
}

replaceDialog?.addEventListener('close', () => {
  const run = replacement;
  replacement = null;
  if (!run) return;
  if (replaceDialog.returnValue === 'save') openSave(null, run);
  if (replaceDialog.returnValue === 'replace') run();
});

function openSave(item = null, next = null, asCopy = false) {
  toRename = item;
  afterSave = next;
  saveCopy = asCopy;
  $('#save-title').textContent = item ? t.rename : t.saveTitle;
  $('#save-name').value = item?.name ?? state.circuit.name;
  $('#save-error').textContent = '';
  saveDialog.showModal();
  $('#save-name').select();
}
$('#save-form')?.addEventListener('submit', event => {
  event.preventDefault();
  const name = $('#save-name').value.trim();
  if (!name) { $('#save-name').focus(); return; }
  try {
    const original = state.circuit.id;
    const item = saveCircuit(localStorage, { ...(toRename ?? state.circuit), ...(saveCopy ? { id: uid() } : {}), name });
    if (item.id === original || saveCopy) {
      if (saveCopy) {
        for (const entry of [...state.past, ...state.future]) {
          if (entry.circuit.id === original) Object.assign(entry.circuit, { id: item.id, name });
        }
      }
      state.circuit.id = item.id;
      state.circuit.name = name;
      savedDocument = item.id;
      state.dirty = false;
      try { clearDraft(localStorage, language, original); } catch { /* The saved circuit is already available. */ }
      refreshDraft();
      render();
    }
    announce(toRename ? t.renamed : t.saved);
    saveDialog.close();
    if (openDialog.open) renderSaved();
    const run = afterSave;
    afterSave = null;
    run?.();
  } catch { $('#save-error').textContent = t.storageError; }
});

function renderSaved() {
  const target = $('#saved-list');
  try {
    const saved = readSaved(localStorage);
    if (!saved.length) { target.replaceChildren(element('p', t.noSaved)); return; }
    const list = element('ul');
    list.append(...saved.map(item => {
      const row = element('li');
      const name = element('strong', item.name);
      const actions = element('div', undefined, { className: 'detail-actions' });
      actions.append(button(t.open, () => replaceCircuit(() => {
        load(item, null, Boolean(item.meter), 'ready', null, true);
        workspace.loaded(state.scopeOpen);
        announce(t.loaded);
      })), button(t.rename, () => openSave(item)), button(t.remove, () => {
        try { deleteSaved(localStorage, item.id); announce(t.deleted); renderSaved(); }
        catch { $('#open-error').textContent = t.storageError; }
      }));
      row.append(name, actions);
      return row;
    }));
    target.replaceChildren(list);
  } catch { target.replaceChildren(element('p', t.storageError)); }
}

function loadJson(text) {
  try {
    const circuit = importCircuit(text);
    for (const item of circuit.components) if (Object.hasOwn(boards, item.type)) compileBoard(item);
    replaceCircuit(() => {
      load(circuit);
      importDialog.close();
      workspace.loaded(state.scopeOpen);
      announce(t.loaded);
    });
  } catch (error) { $('#import-error').textContent = Number.isInteger(error.line) ? sketchMessage(error) : t.invalidJson; }
}
$('#import-form')?.addEventListener('submit', event => { event.preventDefault(); loadJson($('#import-text').value); });
$('#import-file')?.addEventListener('change', async event => {
  const file = event.target.files[0];
  if (!file) return;
  if (file.size > 1_000_000) { $('#import-error').textContent = t.invalidJson; return; }
  try { loadJson(await file.text()); } catch { $('#import-error').textContent = t.invalidJson; }
});
function downloadJson() {
  const url = URL.createObjectURL(new Blob([exportCircuit(state.circuit)], { type: 'application/json' }));
  const link = element('a', undefined, { href: url, download: `ecschema-${state.circuit.id}.json` });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function analyze(initial,caseId) {
  if(analyzing || troubleshooting)return;
  analyzing=true;
  cancelTick();
  const onClose=()=>{
    analyzing=false;syncTimer();
    const opener=$('[data-action=analysis]');
    const target=opener?.getClientRects().length?opener:$('.app-bottom details summary');
    target?.focus({preventScroll:true});
  };
  try{
    const {openAnalysis}=await import('./analysis.mjs');
    openAnalysis({circuit:copy(state.circuit),language,strings:t,initial,caseId,onClose,
      apply:circuit=>change(()=>{state.circuit=validateCircuit(circuit)})});
  }catch(e){onClose();announce(language==='id'?'Analisis tidak tersedia.':'Analysis unavailable.');console.error(e)}
}
const actions = {
  analysis:()=>analyze(),
  new: () => replaceCircuit(() => { load(emptyCircuit(t.untitled)); workspace.loaded(false); workspace.build(); }),
  'entry-new': () => actions.new(),
  'try-ohms': () => {
    if (state.lesson !== 'ohms-law' || state.dirty) {
      replaceCircuit(() => {
        load(templateCircuit('ohms-law', language), 'ohms-law');
        workspace.loaded(false);
        actions.start();
      });
      return;
    }
    actions.start();
    workspace.revealCanvas();
  },
  'resume-draft': () => {
    const draft = recovery;
    if (draft) replaceCircuit(() => { load(draft.circuit, draft.lesson, draft.meterOpen, 'ready', draft); workspace.loaded(draft.scopeOpen); });
  },
  open: () => workspace.openFiles(),
  save: () => openSave(),
  'save-as': () => openSave(null, null, true),
  select: () => { state.tool = null; state.pending = null; render(); board.focus({ preventScroll: true }); },
  undo: () => restore(state.past, state.future),
  redo: () => restore(state.future, state.past),
  start: () => { entryVisible = false; state.simulation = 'running'; update(); },
  stop: () => { state.simulation = 'stopped'; update(); },
  reset: () => {
    const controls = transistorControls();
    const resetRow = state.lesson === 'bjt-astable' ? controls?.rows[0] : state.lesson === 'bjt-latch' ? controls?.rows[1] : null;
    if (resetRow) for (const [item, value] of resetRow[1]) item.closed = value;
    state.simulation = 'ready';
    transient = new TransientRun();
    update();
  },
  step: () => { if (isTransient() && state.simulation !== 'running') { state.simulation = 'stopped'; advanceTime(stepMilliseconds); } },
  charge: () => setPosition(activeChangeover(), 'charge'),
  discharge: () => setPosition(activeChangeover(), 'discharge'),
  'gate-on': () => setSwitch(activeGateSwitch(), true),
  'gate-off': () => setSwitch(activeGateSwitch(), false),
  'ic-first': () => { const action = icActions()?.rows[0]; if (action) setSwitch(action[1], action[2]); },
  'ic-second': () => { const action = icActions()?.rows[1]; if (action) setSwitch(action[1], action[2]); },
  ...Object.fromEntries(bjtButtons.map((name, i) => [name, () => applyTransistorControl(i)])),
  'micro-press': () => setSwitch(microSwitch(), true),
  'micro-release': () => setSwitch(microSwitch(), false),
  'micro-power': () => { const item = sketchBoard(); if (item) change(() => { item.powered = !item.powered; }); },
  'sketch-apply': applySketch,
  'sketch-jump': () => {
    const source = $('#sketch-source');
    const line = Number($('#sketch-error').dataset.line);
    const from = source.value.split('\n').slice(0, line - 1).reduce((total, value) => total + value.length + 1, 0);
    const end = source.value.indexOf('\n', from);
    source.focus();
    source.setSelectionRange(from, end < 0 ? source.value.length : end);
  },
  'serial-clear': () => {
    const entry = transient.boardStates.get(sketchBoardId)?.state;
    if (entry) { cancelTick(); entry.serial = ''; renderSketch(); syncTimer(); }
  },
  enlarge: () => zoom(0.78),
  shrink: () => zoom(1.28),
  fit: () => { state.camera = circuitBounds(state.circuit); draw(); },
  'clear-probe': () => change(() => { state.circuit.probe = { p: null, n: null }; state.tool = null; }),
  'cancel-tool': () => { state.tool = null; state.pending = null; render(); board.focus({ preventScroll: true }); },
  'meter-place-pair': event => {
    state.meterOpen = true;
    workspace?.prepareProbe();
    chooseTool('meter-pair-red');
    if (event.detail === 0 && activeMeterLead()) board.querySelector('[data-pin]')?.focus({ preventScroll: true });
  },
  'meter-toggle': () => { state.meterOpen = !state.meterOpen; if (activeMeterLead()) state.tool = null; render(); },
  'meter-remove-red': () => setMeter('red', null),
  'meter-remove-black': () => setMeter('black', null),
  'meter-sound': toggleBuzzer,
  'scope-toggle': () => {
    if (state.scopeOpen) {
      state.scopeOpen = false;
      if (activeScopeLead()) state.tool = null;
      render();
    } else change(() => {
      state.circuit.scope ??= emptyScope();
      state.scopeOpen = true;
    });
  },
  ...Object.fromEntries(scopeLeads.map(lead => [`scope-remove-${lead}`, () => setScopeProbe(lead, null)])),
  'delete-selected': removeSelection,
  import: () => { $('#import-error').textContent = ''; $('#import-text').value = ''; $('#import-file').value = ''; importDialog.showModal(); },
  export: () => { $('#export-text').value = exportCircuit(state.circuit); exportDialog.showModal(); $('#export-text').select(); },
  download: downloadJson
};
for (const control of document.querySelectorAll('[data-action]')) control.addEventListener('click', event => actions[control.dataset.action](event));
$('[data-workspace-measure]')?.addEventListener('click', () => workspace.measure());
$('[data-workspace-hide-scope]')?.addEventListener('click', () => {
  actions['scope-toggle']();
  workspace.closeDeck();
});
for (const control of document.querySelectorAll('[data-tool]')) control.addEventListener('click', event => {
  if (/^(meter|scope)-/.test(control.dataset.tool) && control.dataset.tool !== state.tool) workspace?.prepareProbe();
  chooseTool(control.dataset.tool);
  if ((activeMeterLead() || activeScopeLead()) && event.detail === 0) board.querySelector('[data-pin]')?.focus();
});
$('#meter-mode').addEventListener('change', event => setMeter('mode', event.target.value));
$('#meter-port').addEventListener('change', event => setMeter('port', event.target.value));
document.addEventListener('visibilitychange', renderMeter);
window.addEventListener('pagehide', () => buzzer.update(false));
window.addEventListener('pageshow', renderMeter);
for (const control of document.querySelectorAll('[data-meter-lesson]')) {
  control.addEventListener('click', () => {
    const lesson = meterLessons.find(item => item.mode === control.dataset.meterLesson);
    replaceCircuit(() => { load(meterLessonCircuit(lesson, language), `dmm-${lesson.mode}`, true); workspace.loaded(false); announce(t.loaded); });
  });
}
for (const control of document.querySelectorAll('[data-example]')) {
  control.addEventListener('click', () => {
    const slug = control.dataset.example;
    const example = templates.find(item => item.slug === slug);
    const circuit = templateCircuit(slug, language);
    replaceCircuit(() => {
      load(circuit, slug, Boolean(circuit.meter), example?.type && !example.transient ? 'running' : 'ready');
      workspace.loaded(state.scopeOpen);
      announce(t.loaded);
    });
  });
}
for (const link of document.querySelectorAll('#language-link, [data-language-link]')) link.addEventListener('click', event => {
  if (troubleshooting) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  try {
    const locale = language === 'id' ? 'en' : 'id';
    const lesson = templates.find(item => item.slug === state.lesson);
    const practice = meterLessons.find(item => `dmm-${item.mode}` === state.lesson);
    const draft = copy(state.circuit);
    if (lesson && draft.name === lesson[language][0]) draft.name = lesson[locale][0];
    if (practice && draft.name === practice[language].title) draft.name = practice[locale].title;
    sessionStorage.setItem(handoffKey, JSON.stringify({ locale, circuit: exportCircuit(draft), lesson: state.lesson, simulation: state.simulation, meterOpen: state.meterOpen, scopeOpen: state.scopeOpen, dirty: state.dirty }));
  } catch { /* The destination can still open its default example. */ }
});
$('#current-toggle')?.addEventListener('change', event => { state.showCurrent = event.target.checked; draw(); });
if (!troubleshooting) window.addEventListener('storage', () => { refreshDraft(); renderDraft(); });
page.addEventListener('keydown', event => {
  if (event.defaultPrevented || document.querySelector('dialog[open]') || /^(INPUT|SELECT|TEXTAREA)$/.test(event.target.tagName)) return;
  if (event.key === 'Escape') { state.tool = null; state.pending = null; render(); }
  if (troubleshooting) return;
  if (event.key === 'Delete') removeSelection();
  if (!(event.ctrlKey || event.metaKey)) return;
  const key = event.key.toLowerCase();
  if (key === 'z' || key === 'y') { event.preventDefault(); actions[key === 'y' || event.shiftKey ? 'redo' : 'undo'](); }
  if (key === 's') { event.preventDefault(); actions.save(); }
});

const mission = troubleshooting ? initializeMissions({ language, state, quantity, applyCircuit(circuit, fresh) {
  if (circuit) state.circuit = circuit;
  if (fresh) Object.assign(state, { camera: circuitBounds(circuit), selection: null, tool: null, pending: null, meterOpen: true, simulation: 'running' });
  if (!circuit) state.simulation = 'ready';
  update();
} }) : null;
mission?.restore();
update();
if(!troubleshooting && labParams.get('analysis'))analyze(labParams.get('analysis'),labParams.get('case'));
