import { emptyMeter } from './model.mjs';
import { emptyScope } from './scope.mjs';

export const classBSlug = 'push-pull-class-b';
export const classABSlug = 'push-pull-class-ab';
export const classABAssemblySearch = '?circuit=push-pull-class-ab&setup=assembly';

export const classABTemplates = [
  {
    slug: classBSlug, type: 'class-ab', transient: true, instrument: true,
    id: ['Push-pull kelas B · NPN dan PNP', 'Lihat pembagian arus dan distorsi saat sinyal melewati nol.',
      'NPN dan PNP menggerakkan beban 220 Ω dari catu simetris ±5 V. Kedua basis menerima masukan melalui resistor 220 Ω. Di sekitar nol kedua transistor belum menghantar pada model ini.',
      'Jalankan sinus 4 Vpp pada 10 Hz. Bandingkan CH1 dengan CH2 di sekitar nol. Keluaran sekitar 2,46 Vpp dan sempat mendatar.'],
    en: ['Class B push-pull · NPN and PNP', 'Observe the alternating current paths and distortion near zero.',
      'The NPN and PNP drive a 220 Ω load from ±5 V supplies. Each base receives the input through a 220 Ω resistor. Near zero neither transistor conducts in this model.',
      'Run the 4 Vpp, 10 Hz sine wave. Compare CH1 and CH2 near zero. The output is about 2.46 Vpp and briefly goes flat.'],
    related: [classABSlug, 'bjt-emitter-follower']
  },
  {
    slug: classABSlug, type: 'class-ab', transient: true, instrument: true,
    id: ['Amplifier kelas AB · Bias push-pull', 'Ukur arus diam, keluaran, dan pemulihan setelah gangguan.',
      'B3 dan B4 masing-masing memberi pergeseran bias 0,74 V pada basis. R3 dan R4 masing-masing 10 Ω. T1 memilih sinus atau input 0 V untuk mengukur arus diam. S1 memutus jalur emitor PNP.',
      'Pilih Input 0 V pada T1 dan ukur tegangan DC di R3. Nilai sekitar 31,6 mV berarti arus diam sekitar 3,16 mA. Pilih Sinyal uji untuk melihat keluaran sekitar 3,86 Vpp.'],
    en: ['Class AB amplifier · Push-pull bias', 'Measure idle current, output and recovery after a fault.',
      'B3 and B4 each apply a 0.74 V offset at the base. R3 and R4 are 10 Ω each. T1 selects the sine wave or a 0 V input for measuring idle current. S1 opens the PNP emitter path.',
      'Select 0 V input on T1 and read the DC voltage across R3. About 31.6 mV corresponds to an idle current near 3.16 mA. Select Test signal to see about 3.86 Vpp at the output.'],
    related: [classBSlug, 'amplifier-mono']
  }
];

function buildSources(circuit, { add, join, line }) {
  const upper = add('battery', 95, 115, 90);
  circuit.components.at(-1).volts = 5;
  const lower = add('battery', 95, 469, 90);
  circuit.components.at(-1).volts = 5;
  const generator = add('generator', 95, 277, 90);
  Object.assign(circuit.components.at(-1).signal, { frequency: 10, amplitude: 4 });
  const ground = add('ground', 260, 614) + ':g';
  const select = add('changeover', 270, 242);
  const high = join('positive', 445, 67);
  const low = join('negative', 445, 517);
  const common = join('common', 260, 557);
  const driver = join('driver', 362, 242);
  const supplyCommon = join('supply-common', 40, 557);
  const signalReturn = join('signal-return', 146, 557);
  const idleReturn = join('idle-return', 185, 557);
  line(upper + ':p', high);
  line(lower + ':n', low);
  line(upper + ':n', join('upper-return', 40, 163), join('lower-return', 40, 421), supplyCommon);
  line(lower + ':p', '@lower-return');
  line(supplyCommon, signalReturn, idleReturn, common, ground);
  line(generator + ':n', join('signal-return-bend', 95, 367), join('signal-return-leg', 146, 367), signalReturn);
  line(generator + ':p', join('source', 95, 214), select + ':a');
  line(select + ':b', join('idle-input', 185, 270), idleReturn);
  line(select + ':c', driver);
  circuit.scope = { ...emptyScope(), ch1: driver, reference: ground, ch1Div: 2, ch2Div: 2, timeDiv: .02 };
  return { high, low, common, ground, driver };
}

export function buildPushPull(circuit, { add, join, line }, biased, assembly) {
  const { high, low, common, ground, driver } = buildSources(circuit, { add, join, line });
  if (assembly) return;

  const q1 = add('npn', 716, 155);
  const q2 = add('pnp', 716, 400);
  const r1 = add('resistor', 580, 155, 0, 220);
  const r2 = add('resistor', 580, 400, 0, 220);
  const r3 = add('resistor', 850, 225, 0, 10);
  const r4 = add('resistor', 850, 325, 180, 10);
  const r5 = add('resistor', 1120, 368, 90, 220);
  const switchId = add('switch', 985, 325, 180);
  const output = join('output', 1033, 225);

  if (biased) {
    const biasN = add('battery', 455, 155, 180);
    circuit.components.at(-1).volts = .74;
    const biasP = add('battery', 455, 400);
    circuit.components.at(-1).volts = .74;
    line(driver, join('bias-upper', 362, 155), biasN + ':n');
    line(driver, join('bias-lower', 362, 400), biasP + ':p');
    line(biasN + ':p', r1 + ':a');
    line(biasP + ':n', r2 + ':a');
  } else {
    line(driver, join('input-top', 362, 155), r1 + ':a');
    line(driver, join('input-bottom', 362, 400), r2 + ':a');
  }
  line(high, join('upper-collector', 744, 67), q1 + ':c');
  line(low, join('lower-collector', 744, 517), q2 + ':c');
  line(r1 + ':b', q1 + ':b');
  line(r2 + ':b', q2 + ':b');
  line(q1 + ':e', join('emitter-top', 744, 225), r3 + ':a');
  line(q2 + ':e', join('emitter-bottom', 744, 325), r4 + ':b');
  line(r4 + ':a', switchId + ':b');
  line(r3 + ':b', output, switchId + ':a');
  line(output, join('load-top', 1120, 225), r5 + ':a');
  line(r5 + ':b', join('load-return', 1120, 557), common);
  circuit.scope.ch2 = r5 + ':a';
  circuit.meter = { ...emptyMeter(), red: r3 + ':a', black: r3 + ':b' };
}
