import { copy, endpoints, meterModes, meterPort, uid, validateCircuit } from './model.mjs';
import { solve } from './solver.mjs';
import { templateCircuit } from './templates.mjs';
import { forwardDrop } from './semiconductors.mjs';

const feed = ['@top-left', 'R1:a'];
const validStatus = ['ok', 'open', 'connected', 'disconnected'];
const storageKey = 'ecschema.missions.v1';
const across = (mode, part, value, conditions) => ({ mode, pins: [`${part}:a`, `${part}:b`], value, ...conditions });
const volts = (part, value) => across('voltage', part, value, { power: true });
const ohms = (part, value) => across('resistance', part, value, { power: false });
const amps = value => ({ mode: 'current', pins: feed, value, power: true, feedOpen: true, switchClosed: true });
const ledPolarity = value => ({ mode: 'voltage', pins: ['LED1:a', 'LED1:k'], value, power: true, isolated: false, feedOpen: false });
const ledTest = (pins, value) => ({ mode: 'diode', pins, value, power: false, isolated: true, direction: true, tolerance: .05 });
const forwardLed = ['LED1:a', 'LED1:k'];
const reverseLed = [...forwardLed].reverse();
const reverseLedTest = ledTest(reverseLed, 'open');

export const missions = [
  {
    id: 'series', version: 1, template: 'series', checks: { total: .004, r1: 4, r2: 8 },
    variants: [{ component: 'R1', kind: 'resistor-open', evidence: [[volts('R1', 12)], [ohms('R1', 'open')]] }],
    idText: ['Rangkaian seri terhenti', 'Arus rangkaian turun ke nol ketika baterai tersambung.', 'Arus 4 mA. Tegangan pada R1 dan R2 masing-masing 4 V dan 8 V.', 'Bandingkan jatuh tegangan pada kedua resistor.', 'Dengan suplai dilepas, ukur resistansi pada komponen yang menerima seluruh tegangan.'],
    en: ['Series circuit stopped', 'The circuit current fell to zero with the battery connected.', '4 mA. The voltage drops across R1 and R2 are 4 V and 8 V.', 'Compare the voltage drops across the two resistors.', 'With the supply disconnected, measure the resistance of the part that had the full voltage across it.']
  },
  {
    id: 'switch', version: 1, template: 'switch', checks: { total: .012, openCurrent: 0 },
    variants: [{ component: 'S1', kind: 'switch-open', evidence: [
      [{ ...volts('S1', 12), switchClosed: true }],
      [across('continuity', 'S1', 'open', { power: false, switchClosed: true })]
    ] }],
    idText: ['Rangkaian sakelar tidak merespons', 'Arus tetap nol walau perintah sakelar sudah tertutup.', 'S1 tertutup menghasilkan 12 mA. S1 terbuka menghasilkan 0 A.', 'Bandingkan perilaku rangkaian saat perintah sakelar dibuka dan ditutup.', 'Ukur di kedua terminal sakelar saat diperintahkan tertutup. Lepas suplai jika memakai kontinuitas.'],
    en: ['Switch circuit does not respond', 'Current stays at zero when the switch is commanded closed.', 'S1 closed gives 12 mA. S1 open gives 0 A.', 'Compare circuit behavior with the switch commanded open and closed.', 'Measure across the switch while it is commanded closed. Disconnect the supply for continuity mode.']
  },
  {
    id: 'resistance', version: 1, template: 'ohms-law', checks: { total: .012, r1Ohms: 1000 },
    variants: [{ component: 'R1', kind: 'resistor-drift', ohms: 2000, evidence: [[ohms('R1', 2000)], [volts('R1', 12), amps(.006)]] }],
    idText: ['Arus lebih rendah dari perkiraan', 'Rangkaian masih mengalirkan arus, tetapi hanya sekitar setengah dari target.', 'Baterai 12 V dan R1 nominal 1 kΩ menghasilkan 12 mA.', 'Periksa apakah tegangan pada beban berubah.', 'Ukur resistor dengan suplai dilepas, atau gunakan hasil tegangan dan arus untuk menghitung resistansi.'],
    en: ['Current lower than expected', 'Current still flows, but the reading is about half the target.', 'A 12 V battery and nominal 1 kΩ R1 give 12 mA.', 'Check whether the voltage across the load changed.', 'Measure resistance with the supply disconnected, or use the voltage and series current readings to work it out.']
  },
  {
    id: 'divider', version: 1, template: 'voltage-divider', checks: { midpoint: 6, total: .006 },
    variants: [
      { component: 'R1', kind: 'resistor-open', evidence: [[amps(0)], [ohms('R2', 1000)]] },
      { component: 'R2', kind: 'resistor-short', evidence: [[amps(.012)], [ohms('R2', 0)]] }
    ],
    idText: ['Keluaran pembagi tegangan 0 V', 'Titik tengah terbaca 0 V. Dugaan awal mencakup gangguan pada sisi suplai atau sisi ground.', 'Titik tengah 6 V dan arus total 6 mA.', 'Pengukuran titik tengah mengonfirmasi gejala. Cari apakah arus total masih mengalir.', 'Ukur arus total melalui jalur arus yang dibuka, atau lepas suplai lalu ukur resistansi R2.'],
    en: ['Voltage divider output at 0 V', 'The midpoint reads 0 V. A fault on either side of the divider could explain the symptom.', '6 V at the midpoint and 6 mA total current.', 'The midpoint reading confirms the symptom. Find out whether the circuit still draws current.', 'Measure total current through the opened current path, or disconnect the supply and measure R2.']
  },
  {
    id: 'led', version: 1, template: 'led-current', checks: { ledVoltage: 2, ledCurrent: .01 },
    tolerances: { ledVoltage: .05, ledCurrent: .0002 },
    variants: [
      { component: 'LED1', kind: 'led-reversed', evidence: [[ledPolarity(-12), ledTest(forwardLed, forwardDrop.led), reverseLedTest]] },
      { component: 'LED1', kind: 'led-open', evidence: [[ledPolarity(12), ledTest(forwardLed, 'open'), reverseLedTest]] }
    ],
    idText: ['LED tidak menyala', 'LED padam ketika suplai tersambung. Periksa pemasangan dan kondisi LED.', 'LED menyala, dengan sekitar 2 V dari anoda ke katoda dan arus maju 10 mA.', 'Ukur tegangan LED dari anoda ke katoda ketika rangkaian tersambung. Perhatikan tandanya.', 'Putuskan suplai, lepas satu kaki LED, dan catat hasil Uji Dioda pada kedua arah. Bandingkan dengan tanda tegangan saat suplai tersambung.'],
    en: ['LED stays dark', 'The LED stays dark with power connected. Check its connections and condition.', 'The LED lights with about 2 V from anode to cathode and 10 mA of forward current.', 'Measure from anode to cathode with the supply connected and note the sign.', 'Disconnect the supply, lift one LED leg, and record diode test readings in both directions. Compare them with the voltage sign you measured with power on.']
  }
];

export const missionText = (mission, lang) => mission[lang === 'id' ? 'idText' : 'en'];
const definitionOf = session => missions.find(item => item.id === session.id);
const defectOf = session => session.replaced ? null : definitionOf(session).variants[session.variant];
export const missionDefect = session => {
  const defect = defectOf(session);
  return defect?.kind === 'led-reversed' ? null : defect;
};

export function newMission(mission, variant = Math.floor(Math.random() * mission.variants.length)) {
  return { id: mission.id, version: mission.version, variant, power: true, feedOpen: false, switchClosed: true,
    isolated: false, meter: null, hints: 0, evidence: [], diagnosis: null, replaced: false, complete: false };
}

const hasPair = (wire, [a, b]) => (wire.a === a && wire.b === b) || (wire.a === b && wire.b === a);
const batteryLink = wire => wire.a.startsWith('B1:') || wire.b.startsWith('B1:');

export function missionCircuit(session, lang) {
  const mission = definitionOf(session);
  const circuit = templateCircuit(mission.template, lang);
  circuit.name = missionText(mission, lang)[0];
  circuit.probe = { p: null, n: null };
  circuit.meter = copy(session.meter);
  circuit.wires = circuit.wires.filter(w => (session.power || !batteryLink(w)) && (!session.feedOpen || !hasPair(w, feed)));
  if (mission.id === 'led') {
    if (defectOf(session)?.kind === 'led-reversed') {
      circuit.components.find(c => c.id === 'LED1').rotation = 180;
      const flip = key => key === 'LED1:a' ? 'LED1:k' : key === 'LED1:k' ? 'LED1:a' : key;
      circuit.wires = circuit.wires.map(w => ({ ...w, a: flip(w.a), b: flip(w.b) }));
    }
    if (session.isolated) circuit.wires = circuit.wires.filter(w => w.a !== 'LED1:k' && w.b !== 'LED1:k');
  }
  for (const component of circuit.components) if (component.type === 'switch') component.closed = session.switchClosed;
  return circuit;
}

const near = (actual, target) => Number.isFinite(actual) && Math.abs(actual - target) <= Math.max(Math.abs(target) * 1e-6, 1e-9);

export function captureEvidence(session, reading) {
  const meter = session.meter;
  if (session.diagnosis || !meter?.red || !meter.black || !validStatus.includes(reading?.status) || meter.port !== meterPort(meter.mode)) return null;
  const { power, feedOpen, switchClosed, isolated } = session;
  const observation = { ...meter, status: reading.status, value: reading.value, power, feedOpen, switchClosed,
    ...(session.id === 'led' ? { isolated } : {}) };
  const existing = session.evidence.findIndex(item => Object.entries(observation).every(([key, value]) => item[key] === value));
  if (existing >= 0) return existing;
  session.evidence.push({ ...observation, id: uid() });
  return session.evidence.length - 1;
}

function matches(reading, rule) {
  if (reading.mode !== rule.mode || reading.port !== meterPort(rule.mode) || reading.power !== rule.power) return false;
  if (rule.feedOpen !== undefined && reading.feedOpen !== rule.feedOpen) return false;
  if (rule.switchClosed !== undefined && reading.switchClosed !== rule.switchClosed) return false;
  if (rule.isolated !== undefined && reading.isolated !== rule.isolated) return false;
  const [a, b] = rule.pins;
  const forward = reading.red === a && reading.black === b;
  if (!forward && (rule.direction || !(reading.red === b && reading.black === a))) return false;
  if (rule.value === 'open') return reading.status === 'open';
  const reversed = !forward && (rule.mode === 'voltage' || rule.mode === 'current');
  const expected = reversed ? -rule.value : rule.value;
  return reading.status === 'ok' && (rule.tolerance
    ? Number.isFinite(reading.value) && Math.abs(reading.value - expected) <= rule.tolerance : near(reading.value, expected));
}

export function assessDiagnosis(session, { component, kind, evidence }) {
  if (session.diagnosis) return 'diagnosed';
  if (!component || !kind) return 'pickDiagnosis';
  const defect = defectOf(session);
  const selected = session.evidence.filter(item => evidence.includes(item.id));
  if (!defect.evidence.some(route => route.every(rule => selected.some(item => matches(item, rule))))) return 'moreEvidence';
  if (component !== defect.component || kind !== defect.kind) return 'wrongDiagnosis';
  session.diagnosis = { component, kind, evidence: selected.map(item => item.id) };
  return 'diagnosed';
}

export function replaceComponent(session, component, action = 'replace') {
  if (!session.diagnosis || session.replaced) return 'repairFirst';
  const fault = defectOf(session);
  const expected = fault.kind === 'led-reversed' ? 'reorient' : 'replace';
  if (component !== fault.component || action !== expected) return 'wrongRepair';
  session.replaced = true;
  return action === 'reorient' ? 'reoriented' : 'replaced';
}

function signature(circuit) {
  const parts = circuit.components.map(({ id, type, ohms, closed }) => JSON.stringify([id, type, ohms, closed])).sort();
  const wires = circuit.wires.map(w => [w.a, w.b].sort().join('|')).sort();
  return JSON.stringify([parts, wires]);
}

function metrics(mission, circuit, defect) {
  const normal = { ...circuit, meter: null, components: circuit.components.map(c => c.type === 'switch' ? { ...c, closed: true } : c) };
  const result = solve(normal, defect);
  const batteryCurrent = result.parts.get('B1').current;
  const values = { total: batteryCurrent === null ? null : Math.abs(batteryCurrent), r1: result.parts.get('R1')?.voltage, r2: result.parts.get('R2')?.voltage,
    midpoint: result.nodeVolts.get('@midpoint'), ledVoltage: result.parts.get('LED1')?.voltage, ledCurrent: result.parts.get('LED1')?.current };
  if ('openCurrent' in mission.checks) {
    const opened = { ...normal, components: normal.components.map(c => c.type === 'switch' ? { ...c, closed: false } : c) };
    const current = solve(opened, defect).parts.get('B1').current;
    values.openCurrent = current === null ? null : Math.abs(current);
  }
  if ('r1Ohms' in mission.checks) {
    const passive = { ...normal, wires: normal.wires.filter(w => !batteryLink(w)), meter: { mode: 'resistance', port: 'v-ohm', red: 'R1:a', black: 'R1:b' } };
    values.r1Ohms = solve(passive, defect).meter.value;
  }
  return Object.fromEntries(Object.keys(mission.checks).map(key => [key, values[key]]));
}

export function verifyRepair(session, circuit) {
  if (!session.replaced) return 'repairFirst';
  const branching = circuit.meter?.mode === 'current' && circuit.meter.port === 'amp' && circuit.meter.red && circuit.meter.black;
  if (!session.power || session.feedOpen || session.isolated || branching) return 'restoreSetup';
  const mission = definitionOf(session);
  if (signature(circuit) !== signature(missionCircuit(session, 'en'))) return 'restoreSetup';
  const found = metrics(mission, circuit, null);
  if (!Object.entries(mission.checks).every(([key, value]) => mission.tolerances
    ? Number.isFinite(found[key]) && Math.abs(found[key] - value) <= mission.tolerances[key] : near(found[key], value))) return 'verificationFailed';
  session.complete = true;
  return 'complete';
}

export function missionReview(session, lang) {
  const mission = definitionOf(session);
  const before = { ...session, power: true, feedOpen: false, isolated: false, replaced: false };
  const after = { ...before, replaced: true };
  return { before: metrics(mission, missionCircuit(before, lang), missionDefect(before)), after: metrics(mission, missionCircuit(after, lang), null) };
}

function readProgress(storage) {
  try {
    const data = JSON.parse(storage.getItem(storageKey));
    return data?.version === 1 && data.entries && typeof data.entries === 'object' && !Array.isArray(data.entries) ? data.entries : {};
  } catch { return {}; }
}

export function openMission(storage, mission) {
  const { session, completed } = readProgress(storage)[mission.id] ?? {};
  if (!session || session.id !== mission.id || session.version !== mission.version || !Number.isInteger(session.variant) || !mission.variants[session.variant]) return { session: null, completed: completed === true };
  try {
    if (![session.power, session.feedOpen, session.switchClosed].every(value => typeof value === 'boolean') || !Array.isArray(session.evidence)) throw new Error('mission');
    session.isolated = mission.id === 'led' && session.isolated === true;
    const circuit = validateCircuit(missionCircuit(session, 'en'));
    const keys = new Set(endpoints(circuit));
    session.meter = circuit.meter;
    session.evidence = session.evidence.filter(item => item && typeof item.id === 'string' && keys.has(item.red) && keys.has(item.black)
      && meterModes.includes(item.mode) && item.port === meterPort(item.mode) && validStatus.includes(item.status) && (Number.isFinite(item.value) || item.value === null));
    const storedDiagnosis = session.diagnosis;
    session.diagnosis = null;
    const accepted = storedDiagnosis && Array.isArray(storedDiagnosis.evidence) && assessDiagnosis({ ...session, replaced: false }, storedDiagnosis) === 'diagnosed';
    if (accepted) session.diagnosis = storedDiagnosis;
    session.replaced = Boolean(accepted && session.replaced === true);
    session.complete = session.replaced && session.complete === true;
    session.hints = Number.isInteger(session.hints) ? Math.max(0, Math.min(2, session.hints)) : 0;
    return { session, completed: completed === true };
  } catch { return { session: null, completed: completed === true }; }
}

export function saveMission(storage, session) {
  const entries = readProgress(storage);
  entries[session.id] = { session, completed: session.complete || entries[session.id]?.completed === true };
  storage.setItem(storageKey, JSON.stringify({ version: 1, entries }));
}
