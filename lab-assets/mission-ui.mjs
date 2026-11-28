import { missionStrings } from './mission-strings.mjs';
import { meterStrings } from './strings.mjs';
import { formatMeterValue } from './schematic.mjs';
import { assessDiagnosis, captureEvidence, missionCircuit, missionDefect, missionReview, missionText, missions, newMission, openMission, replaceComponent, saveMission, verifyRepair } from './missions.mjs';

const $ = selector => document.querySelector(selector);
const command = key => $(`[data-mission-action="${key}"]`);
const units = { total: 'A', r1: 'V', r2: 'V', midpoint: 'V', openCurrent: 'A', r1Ohms: 'Ω', ledVoltage: 'V', ledCurrent: 'A' };

function make(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

export function initializeMissions({ language, state, applyCircuit, quantity }) {
  const t = missionStrings[language];
  const meter = meterStrings[language];
  const catalog = $('#mission-catalog');
  const evidenceList = $('#mission-evidence-list');
  const diagnosisForm = $('#mission-diagnosis');
  const repairForm = $('#mission-repair');
  const review = $('#mission-review');
  const feedback = $('#mission-feedback');
  let session = null;
  let mission = null;
  let storage;
  try { storage = window.localStorage; } catch { /* Measuring remains available in this session. */ }

  const benchHasSwitch = () => mission?.template === 'switch';
  const isLedMission = () => mission?.id === 'led';
  const stage = () => session.complete ? 2 : session.diagnosis ? 1 : 0;
  const notify = key => { feedback.textContent = t.notices[key] ?? ''; };
  const read = definition => openMission(storage, definition);

  function save() {
    try { saveMission(storage, session); }
    catch { $('#mission-storage').hidden = false; }
  }

  function updateAddress(id) {
    const url = new URL(location.href);
    const next = new URL($('#language-link').href);
    for (const address of [url, next]) {
      if (id) address.searchParams.set('mission', id);
      else address.searchParams.delete('mission');
      address.hash = '';
    }
    history.replaceState(null, '', url);
    $('#language-link').href = next.href;
  }

  function updateCatalog() {
    for (const card of catalog.querySelectorAll('[data-mission-card]')) {
      const definition = missions.find(item => item.id === card.dataset.missionCard);
      const saved = read(definition);
      const button = card.querySelector('button');
      button.textContent = saved.session ? t.resume : t.start;
      button.setAttribute('aria-label', `${button.textContent} · ${missionText(definition, language)[0]}`);
      card.querySelector('.mission-completed').hidden = !saved.completed;
    }
  }

  function describeSetup({ power, feedOpen, switchClosed, isolated }) {
    const setup = [power ? t.powerOn : t.powerOff, feedOpen ? t.feedOpen : t.feedClosed];
    if (benchHasSwitch()) setup.push(switchClosed ? t.switchClosed : t.switchOpen);
    if (isLedMission()) setup.push(isolated ? t.isolated : t.attached);
    return setup.join(' · ');
  }

  function describe(item, index) {
    const amount = item.status === 'open' ? 'OL' : formatMeterValue(item.value, item.mode, language);
    const ports = item.port === 'amp' ? 'A/mA' : 'V/Ω';
    return [`${index + 1}. ${meter.modes[item.mode]} · ${amount}`, `${meter.red} ${item.red} · COM ${item.black} · ${ports}`, describeSetup(item)];
  }

  function renderEvidence() {
    const selected = new Set([...evidenceList.querySelectorAll('input:checked')].map(input => input.value));
    if (session.diagnosis) for (const id of session.diagnosis.evidence) selected.add(id);
    const rows = session.evidence.map((item, index) => {
      const row = make('li', '');
      const label = make('label', '');
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.value = item.id;
      input.checked = selected.has(item.id);
      input.disabled = Boolean(session.diagnosis);
      const info = make('span', '');
      const [line, pins, setup] = describe(item, index);
      info.append(make('strong', line), make('small', pins), make('small', setup));
      label.append(input, info);
      row.append(label);
      return row;
    });
    evidenceList.replaceChildren(...rows);
    $('#mission-evidence-empty').hidden = rows.length > 0;
  }

  function renderReview() {
    const { before, after } = missionReview(session, language);
    $('#mission-review-diagnosis').textContent = `${t.diagnosis} · ${session.diagnosis.component} · ${t.kinds[session.diagnosis.kind]}`;
    $('#mission-review-values').replaceChildren(...Object.keys(after).map(key => {
      const row = make('tr', '');
      const label = make('th', t.metrics[key]);
      label.scope = 'row';
      row.append(label, make('td', quantity(before[key], units[key])), make('td', quantity(after[key], units[key])));
      return row;
    }));
  }

  function render() {
    if (!session) return;
    const index = stage();
    $('#mission-stage').textContent = t.stages[index];
    $('#mission-stage').dataset.stage = String(index);
    const texts = missionText(mission, language);
    $('#mission-hint-text').textContent = session.hints ? texts[2 + session.hints] : '';
    command('hint').hidden = index !== 0;
    command('hint').disabled = session.hints >= 2;
    command('new').hidden = mission.variants.length < 2;
    command('power').textContent = session.power ? t.disconnect : t.reconnect;
    command('feed').textContent = session.feedOpen ? t.closeFeed : t.breakFeed;
    command('switch').hidden = !benchHasSwitch();
    command('switch').textContent = session.switchClosed ? t.openSwitch : t.closeSwitch;
    command('isolate').hidden = !isLedMission();
    command('isolate').disabled = session.power;
    command('isolate').textContent = session.isolated ? t.connectLed : t.isolate;
    $('#mission-setup-status').textContent = describeSetup(session);
    const reading = state.result?.meter;
    command('record').hidden = index !== 0;
    command('record').disabled = !reading || !['ok', 'open', 'connected', 'disconnected'].includes(reading.status);
    diagnosisForm.hidden = index !== 0;
    repairForm.hidden = index !== 1;
    $('#mission-replacement-controls').hidden = session.replaced;
    command('verify').disabled = !session.replaced;
    review.hidden = !session.complete;
  }

  function activate(definition, next, focus = true) {
    mission = definition;
    session = next;
    catalog.hidden = true;
    $('#workbench').hidden = false;
    const [name, symptom, healthy] = missionText(mission, language);
    $('#mission-title').textContent = name;
    $('#mission-symptom').textContent = symptom;
    $('#mission-healthy').textContent = healthy;
    $('#mission-record-note').textContent = '';
    notify('');
    const circuit = missionCircuit(session, language);
    const led = isLedMission();
    $('#mission-setup-help').textContent = led ? t.ledHint : t.feedHint;
    $('#mission-repair-help').textContent = led ? t.restoreLed : t.repairReady;
    $('#mission-replacement-label').textContent = led ? t.component : t.replacement;
    $('#mission-repair-choice').hidden = !led;
    $('#mission-repair-action').required = led;
    $('#mission-repair-action').value = '';
    $('#mission-repair-submit').textContent = led ? t.applyRepair : t.replace;
    for (const input of [$('#mission-part'), $('#mission-replacement')]) {
      const parts = circuit.components.filter(part => ['resistor', 'switch', 'led'].includes(part.type));
      input.replaceChildren(new Option(t.select, ''), ...parts.map(part => new Option(part.id, part.id)));
    }
    const kinds = Object.entries(t.kinds).filter(([kind]) => kind.startsWith('led-') === led);
    $('#mission-fault').replaceChildren(new Option(t.select, ''), ...kinds.map(([kind, label]) => new Option(label, kind)));
    evidenceList.replaceChildren();
    renderEvidence();
    if (session.complete) renderReview();
    updateAddress(mission.id);
    applyCircuit(circuit, true);
    save();
    if (focus) $('#mission-title').focus();
  }

  function updateSetup(key) {
    session[key] = !session[key];
    notify('');
    applyCircuit(missionCircuit(session, language), false);
    save();
  }

  for (const card of catalog.querySelectorAll('[data-mission-card]')) {
    card.querySelector('button').addEventListener('click', () => {
      const definition = missions.find(item => item.id === card.dataset.missionCard);
      activate(definition, read(definition).session ?? newMission(definition));
    });
  }
  command('catalog').addEventListener('click', () => {
    session = null;
    mission = null;
    applyCircuit(null, false);
    $('#workbench').hidden = true;
    catalog.hidden = false;
    updateAddress();
    updateCatalog();
    $('#mission-catalog-title').focus();
  });
  command('restart').addEventListener('click', () => activate(mission, newMission(mission, session.variant)));
  command('new').addEventListener('click', () => activate(mission, newMission(mission, (session.variant + 1) % mission.variants.length)));
  command('hint').addEventListener('click', () => { session.hints += 1; render(); save(); });
  for (const [action, key] of [['power', 'power'], ['feed', 'feedOpen'], ['switch', 'switchClosed'], ['isolate', 'isolated']]) command(action).addEventListener('click', () => updateSetup(key));
  command('record').addEventListener('click', () => {
    const index = captureEvidence(session, state.result?.meter);
    if (index === null) return;
    renderEvidence();
    save();
    $('#mission-record-note').textContent = t.readingSaved.replace('{number}', index + 1);
  });
  diagnosisForm.addEventListener('submit', event => {
    event.preventDefault();
    const status = assessDiagnosis(session, {
      component: $('#mission-part').value, kind: $('#mission-fault').value,
      evidence: [...evidenceList.querySelectorAll('input:checked')].map(input => input.value)
    });
    notify(status === 'diagnosed' && isLedMission() ? 'ledDiagnosed' : status);
    if (status === 'diagnosed') {
      renderEvidence(); render(); save();
      $('#mission-replacement').focus();
    }
  });
  repairForm.addEventListener('submit', event => {
    event.preventDefault();
    const status = replaceComponent(session, $('#mission-replacement').value, isLedMission() ? $('#mission-repair-action').value : 'replace');
    notify(status === 'wrongRepair' && isLedMission() ? 'ledWrongRepair' : status);
    if (status === 'replaced' || status === 'reoriented') {
      applyCircuit(missionCircuit(session, language), false);
      save();
      command('verify').focus();
    }
  });
  command('verify').addEventListener('click', () => {
    const status = verifyRepair(session, state.circuit);
    notify(status === 'restoreSetup' && isLedMission() ? 'restoreLed' : status);
    if (status === 'complete') {
      renderReview(); render(); save();
      review.querySelector('h2').focus();
    }
  });
  updateCatalog();

  return {
    restore() {
      const definition = missions.find(item => item.id === new URLSearchParams(location.search).get('mission'));
      if (definition) activate(definition, read(definition).session ?? newMission(definition), false);
    },
    render,
    defect: () => session ? missionDefect(session) : null,
    updateMeter() {
      if (session) { session.meter = state.circuit.meter; save(); }
    }
  };
}
