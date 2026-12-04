import { emptyMeter } from './model.mjs';
import { emptyScope } from './scope.mjs';

export const amplifierAssemblySlug = 'amplifier-mono';
export const amplifierAssemblySearch = '?circuit=amplifier-mono&setup=assembly';

export const amplifierCourseTemplates = [
  {
    slug: 'amplifier-bias', type: 'amplifier',
    id: ['Amplifier · Bias transistor', 'Ukur titik kerja DC transistor NPN pada catu 9 V.',
      'R1 dan R2 menentukan bias basis Q1. R3 berada di kolektor, dan R4 di emitor. G1 menjadi referensi pengukuran. Rangkaian ini mengisolasi pengukuran DC dari pengaruh sinyal uji.',
      'Pilih mode Tegangan DC. Ukur basis, emitor, dan kolektor terhadap G1. Ubah R2 ke 2,2 kΩ dan lihat kolektor mendekati tegangan catu. Kembalikan R2 ke 10 kΩ.'],
    en: ['Amplifier · Transistor bias', 'Measure the DC operating point of an NPN transistor on a 9 V supply.',
      'R1 and R2 set the base bias of Q1. R3 is on the collector and R4 is on the emitter. G1 is the measurement reference. This circuit isolates DC measurements from the test signal.',
      'Use DC voltage mode. Measure the base, emitter, and collector relative to G1. Change R2 to 2.2 kΩ and watch the collector approach the supply voltage. Restore R2 to 10 kΩ.'],
    related: ['bjt-common-emitter', amplifierAssemblySlug]
  },
  {
    slug: amplifierAssemblySlug, type: 'amplifier', transient: true, instrument: true,
    id: ['Amplifier mono dua transistor', 'Uji penguat tegangan Q1 dan buffer Q2 pada satu beban resistor.',
      'Q1 menaikkan amplitudo dan membalik fase. Q2 mengikuti keluaran Q1 dan menggerakkan beban R6 melalui C2. S1 membuka jalur catu. S2 membuka jalur sinyal masuk. CH1 membaca sumber uji dan CH2 membaca beban.',
      'Jalankan hingga grafik stabil dan ukur kedua kanal. Buka S2 untuk memeriksa bahwa CH1 masih menerima sinyal uji saat CH2 datar. Tutup S2 dan pastikan keluaran pulih.'],
    en: ['Two-transistor mono amplifier', 'Test the Q1 voltage amplifier and Q2 buffer with one resistive load.',
      'Q1 raises the amplitude and inverts the signal. Q2 follows Q1 and drives R6 through C2. S1 opens the supply and S2 opens the input path. CH1 reads the test source and CH2 reads the load.',
      'Run until the traces settle and measure both channels. Open S2 to check that CH1 still sees the test signal while CH2 goes flat. Close S2 and check that the output returns.'],
    related: ['amplifier-bias', 'bjt-common-emitter', 'bjt-emitter-follower']
  }
];

const railY = 66;
const earthY = 466;

function buildSupply(circuit, { add, join, line }, withSignal) {
  const battery = add('battery', 90, 114, 90);
  circuit.components.at(-1).volts = 9;
  const supplySwitch = add('switch', 221, railY);
  const high = join('supply', 330, railY);
  const ground = add('ground', 216, 520) + ':g';
  const low = join('common', 216, earthY);
  const sourceReturn = join('source-return', 90, earthY);
  line(battery + ':p', supplySwitch + ':a');
  line(supplySwitch + ':b', high);
  line(battery + ':n', join('battery-turn', 19, 162), join('battery-return', 19, earthY), sourceReturn, low, ground);
  if (!withSignal) return { high, low, ground };

  const generator = add('generator', 90, 317, 90);
  Object.assign(circuit.components.at(-1).signal, { frequency: 10, amplitude: .2 });
  const inputSwitch = add('switch', 204, 225);
  const input = join('input', 279, 225);
  line(generator + ':p', join('signal-feed', 90, 225), inputSwitch + ':a');
  line(inputSwitch + ':b', input);
  line(generator + ':n', sourceReturn);
  circuit.scope = { ...emptyScope(), ch1: generator + ':p', reference: ground, ch1Div: .1, ch2Div: .2, timeDiv: .02 };
  return { high, low, ground, input };
}

function buildVoltageStage(circuit, { add, join, line }, { high, low, input }) {
  const r1 = add('resistor', 448, 137, 90, 47000);
  const r2 = add('resistor', 448, 332, 90, 10000);
  const r3 = add('resistor', 578, 126, 90, 4700);
  const r4 = add('resistor', 578, 380, 90, 1000);
  const q1 = add('npn', 550, 260);
  const base = join('base', 448, 225);
  const baseSupply = join('base-supply', 448, railY);
  const collectorSupply = join('collector-supply', 578, railY);
  const baseReturn = join('base-return', 448, earthY);
  const emitterReturn = join('emitter-return', 578, earthY);
  const collector = join('collector', 578, 187);
  line(high, baseSupply, collectorSupply);
  line(baseSupply, r1 + ':a');
  line(r1 + ':b', base, r2 + ':a');
  line(base, join('base-in', 478, 225), join('base-in-down', 478, 260), q1 + ':b');
  line(r2 + ':b', baseReturn);
  line(collectorSupply, r3 + ':a');
  line(r3 + ':b', collector, q1 + ':c');
  line(q1 + ':e', r4 + ':a');
  line(r4 + ':b', emitterReturn);
  line(low, baseReturn, emitterReturn);
  if (input) {
    const c1 = add('capacitor', 357, 225);
    circuit.components.at(-1).microfarads = 10;
    line(input, c1 + ':a'); line(c1 + ':b', base);
  }
  return { collector, collectorSupply, emitterReturn, q1 };
}

function buildBuffer(circuit, { add, join, line }, { collector, collectorSupply, emitterReturn }) {
  const q2 = add('npn', 774, 240);
  const r5 = add('resistor', 802, 381, 90, 1000);
  const c2 = add('capacitor', 926, 310);
  circuit.components.at(-1).microfarads = 100;
  const r6 = add('resistor', 1049, 386, 90, 1000);
  const supply = join('buffer-supply', 802, railY);
  const emitter = join('buffer-emitter', 802, 310);
  const bufferReturn = join('buffer-return', 802, earthY);
  const loadReturn = join('load-return', 1049, earthY);
  line(collector, join('buffer-feed', 672, 187), join('buffer-in', 672, 240), q2 + ':b');
  line(collectorSupply, supply, q2 + ':c');
  line(q2 + ':e', emitter, r5 + ':a');
  line(emitter, c2 + ':a');
  line(c2 + ':b', join('load-input', 1049, 310), r6 + ':a');
  line(r5 + ':b', bufferReturn);
  line(emitterReturn, bufferReturn, loadReturn, r6 + ':b');
  circuit.scope.ch2 = r6 + ':a';
}

export function buildAmplifierCourseExample(circuit, slug, layout, assembly) {
  const withSignal = slug === amplifierAssemblySlug;
  const supply = buildSupply(circuit, layout, withSignal);
  if (assembly) return;
  const stage = buildVoltageStage(circuit, layout, supply);
  if (withSignal) buildBuffer(circuit, layout, stage);
  circuit.meter = { ...emptyMeter(), red: withSignal ? supply.high : stage.q1 + ':c', black: supply.ground };
}
