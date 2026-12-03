import { emptyMeter } from './model.mjs';
import { emptyScope } from './scope.mjs';

export const speakerAssemblySlug = 'speaker-mono';
export const speakerAssemblySearch = '?circuit=speaker-mono&setup=assembly';

export const speakerTemplates = [
  {
    slug: 'speaker-continuity', type: 'speaker',
    id: ['Speaker · Kabel dan beban', 'Ukur kontinuitas kabel dan resistansi beban pengganti speaker.',
      'S1 mewakili sambungan kabel. R1 adalah beban uji 8 Ω. Rangkaian ini sudah terlepas dari sumber daya.',
      'Buka Multimeter. Ukur di kedua terminal S1 dalam mode Kontinuitas. Bandingkan tertutup dan terbuka, lalu ukur R1 dalam mode Resistansi.'],
    en: ['Speaker · Cable and load', 'Measure cable continuity and the resistance of a speaker test load.',
      'S1 represents a cable connection. R1 is an 8 Ω test load. The circuit is disconnected from power.',
      'Open Multimeter. Use Continuity across S1 and compare the closed and open states. Switch to Resistance and measure across R1.'],
    related: ['speaker-volume', 'speaker-mono']
  },
  {
    slug: 'speaker-volume', type: 'speaker', transient: true, instrument: true,
    id: ['Speaker · Pengatur volume', 'Bandingkan sinyal sebelum dan sesudah pembagi tegangan.',
      'R1 dan R2 masing-masing 1 kΩ. Pembagi ini mewakili pengatur volume. CH1 membaca generator dan CH2 membaca titik di antara kedua resistor.',
      'Jalankan dan catat Vpp kedua kanal. Ubah R2 ke 3 kΩ dan ukur kembali. Frekuensi tetap 10 Hz.'],
    en: ['Speaker · Volume control', 'Compare signals before and after a voltage divider.',
      'R1 and R2 are both 1 kΩ. This divider represents the volume control. CH1 reads the generator and CH2 reads the junction between the resistors.',
      'Run and record the Vpp on both channels. Set R2 to 3 kΩ and measure again. The frequency stays at 10 Hz.'],
    related: ['speaker-continuity', 'opamp-non-inverting', 'speaker-mono']
  },
  {
    slug: 'speaker-crossover', type: 'speaker', transient: true, instrument: true,
    id: ['Speaker · Crossover woofer dan tweeter', 'Lihat jalur mana yang meneruskan frekuensi rendah dan tinggi.',
      'CH1 membaca beban woofer R1 setelah L1. CH2 membaca beban tweeter R2 setelah C1 dan S1. Kedua beban 8 Ω. Frekuensi uji memakai skala simulator.',
      'Bandingkan kedua kanal pada 1 Hz dan 20 Hz. Di 20 Hz, atur osiloskop ke 20 ms/div, lalu buka S1 dan lihat CH2 turun sementara CH1 masih bergerak. Tutup S1 untuk memulihkan jalur.'],
    en: ['Speaker · Woofer and tweeter crossover', 'See which branch passes low and high frequencies.',
      'CH1 reads woofer load R1 after L1. CH2 reads tweeter load R2 after C1 and S1. Both loads are 8 Ω. The test frequencies are scaled for the simulator.',
      'Compare the channels at 1 Hz and 20 Hz. At 20 Hz, set the scope to 20 ms/div, then open S1 to see CH2 fall while CH1 still has a signal. Close S1 to restore the branch.'],
    related: ['rc-low-pass', 'rl-step-response', 'speaker-mono']
  },
  {
    slug: speakerAssemblySlug, type: 'speaker', transient: true, instrument: true,
    id: ['Speaker aktif mono · Penguat dan beban', 'Telusuri volume, penguat, dan beban 8 Ω dari satu rangkaian.',
      'R1 dan R2 membagi tegangan masukan. U1 menggunakan catu +2 V dan −2 V terhadap G1. R3 dan R4 menetapkan penguatan sekitar dua kali. R5 mewakili satu driver. S1 membuka jalur catu positif dan S2 membuka jalur driver.',
      'Jalankan dan bandingkan CH1 pada keluaran volume dengan CH2 pada R5. Buka S2: CH2 menjadi datar, sementara sinyal di U1 OUT masih ada. Tutup S2 dan ukur kembali.'],
    en: ['Mono active speaker · Amplifier and load', 'Trace the volume control, amplifier, and 8 Ω load in one circuit.',
      'R1 and R2 divide the input. U1 uses +2 V and −2 V supplies relative to G1. R3 and R4 set a gain of about two. R5 represents one driver. S1 opens the positive supply path and S2 opens the driver path.',
      'Run and compare CH1 at the volume output with CH2 at R5. Open S2: CH2 goes flat while U1 OUT still has a signal. Close S2 and measure again.'],
    related: ['speaker-volume', 'opamp-non-inverting', 'speaker-crossover']
  }
];

function testSource(circuit, { add, join, line }, frequency, amplitude) {
  const fg = add('generator', 105, 205, 90);
  Object.assign(circuit.components.at(-1).signal, { frequency, amplitude });
  const input = join('input', 215, 125);
  const ground = add('ground', 165, 414) + ':g';
  line(fg + ':p', join('source-top', 105, 125), input);
  line(fg + ':n', join('source-return', 105, 357), join('common', 165, 357), ground);
  return { input, ground };
}

function volumeDivider({ add, join, line }, { input }) {
  const upper = add('resistor', 287, 125, 0, 1000);
  const lower = add('resistor', 353, 242, 90, 1000);
  const volume = join('volume', 353, 125);
  line(input, upper + ':a');
  line(upper + ':b', volume, lower + ':a');
  line(lower + ':b', join('volume-return', 353, 357), '@common');
  return volume;
}

function buildCrossover(circuit, layout) {
  const { add, join, line } = layout;
  const { input, ground } = testSource(circuit, layout, 1, 2);
  const coil = add('inductor', 350, 125);
  circuit.components.at(-1).henries = .25;
  const capacitor = add('capacitor', 350, 239);
  circuit.components.at(-1).microfarads = 4000;
  const isolator = add('switch', 502, 239);
  const woofer = add('resistor', 654, 125, 0, 8);
  const tweeter = add('resistor', 654, 239, 0, 8);
  const lows = join('woofer', 525, 125);
  const highs = join('tweeter', 578, 239);
  line(input, coil + ':a');
  line(input, join('crossover-split', 215, 239), capacitor + ':a');
  line(coil + ':b', lows, woofer + ':a');
  line(capacitor + ':b', isolator + ':a');
  line(isolator + ':b', highs, tweeter + ':a');
  line(woofer + ':b', join('woofer-return', 742, 125), join('crossover-return', 742, 239),
    join('speaker-return', 742, 357), '@common');
  line(tweeter + ':b', '@crossover-return');
  circuit.scope = { ...emptyScope(), reference: ground, ch1: lows, ch2: highs, timeDiv: .2, ch1Div: .5, ch2Div: .5 };
}

function buildMono(circuit, layout, assembly) {
  const { add, join, line } = layout;
  const source = testSource(circuit, layout, 10, .4);
  const { ground } = source;
  const upper = add('battery', 106, 470);
  circuit.components.at(-1).volts = 2;
  const lower = add('battery', 106, 560);
  circuit.components.at(-1).volts = 2;
  const supplySwitch = add('switch', 304, 430);
  const positive = join('positive-rail', 405, 430);
  const negative = join('negative-rail', 405, 560);
  line(upper + ':p', join('b1-tip', 34, 470), join('b1-feed', 34, 430), supplySwitch + ':a');
  line(supplySwitch + ':b', positive);
  line(lower + ':n', negative);
  line(upper + ':n', join('b1-return', 188, 470), join('battery-common', 188, 514), ground);
  line(lower + ':p', join('b2-tip', 35, 560), join('b2-return', 35, 514), '@battery-common');
  circuit.scope = { ...emptyScope(), reference: ground, timeDiv: .02, ch1Div: .1, ch2Div: .1 };
  if (assembly) return;

  const volume = volumeDivider(layout, source);
  const amp = add('opamp', 566, 149);
  const gainReturn = add('resistor', 443, 281, 90, 10000);
  const feedback = add('resistor', 568, 312, 0, 10000);
  const loadSwitch = add('switch', 728, 149);
  const load = add('resistor', 837, 260, 90, 8);
  const railReturn = add('resistor', 484, 486, 90, 100000);
  const summing = join('inverting-input', 478, 173);
  const output = join('amplified', 650, 149);
  line(volume, amp + ':plus');
  line(amp + ':minus', summing, join('feedback-left', 478, 312), feedback + ':a');
  line(summing, join('gain-input', 443, 173), gainReturn + ':a');
  line(gainReturn + ':b', join('gain-return', 443, 357), '@volume-return');
  line(feedback + ':b', join('feedback-right', 651, 312), output);
  line(amp + ':out', output, loadSwitch + ':a');
  line(loadSwitch + ':b', join('driver-feed', 837, 149), load + ':a');
  line(load + ':b', join('driver-return', 837, 357), '@gain-return');
  line(positive, join('rail-feed', 484, 430), join('rail-detour', 795, 430),
    join('rail-top', 795, 66), join('amp-plus', 566, 66), amp + ':high');
  line('@rail-feed', railReturn + ':a');
  line(railReturn + ':b', join('rail-return-down', 484, 548), join('rail-return-common', 188, 548), '@battery-common');
  line(negative, join('minus-feed', 710, 560), join('minus-up', 710, 216),
    join('amp-minus', 605, 216), amp + ':low');
  Object.assign(circuit.scope, { ch1: volume, ch2: load + ':a' });
  circuit.meter = { ...emptyMeter(), red: amp + ':high', black: ground };
}

export function buildSpeakerExample(circuit, lesson, layout, assembly) {
  const { add, line } = layout;
  switch (lesson.slug) {
    case 'speaker-continuity': {
      const cable = add('switch', 250, 175);
      const load = add('resistor', 412, 175, 0, 8);
      line(cable + ':b', load + ':a');
      circuit.meter = { ...emptyMeter(), mode: 'continuity', red: cable + ':a', black: cable + ':b' };
      break;
    }
    case 'speaker-volume': {
      const source = testSource(circuit, layout, 10, 2);
      const volume = volumeDivider(layout, source);
      circuit.scope = { ...emptyScope(), reference: source.ground, ch1: source.input, ch2: volume,
        timeDiv: .02, ch1Div: .5, ch2Div: .5 };
      break;
    }
    case 'speaker-crossover':
      buildCrossover(circuit, layout);
      break;
    case speakerAssemblySlug:
      buildMono(circuit, layout, assembly);
      break;
  }
}
