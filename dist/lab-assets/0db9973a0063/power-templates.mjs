import { emptyMeter } from './model.mjs';
import { emptyScope } from './scope.mjs';

export const powerTemplates = [
  {
    slug: 'power-supply-12v', type: 'power', transient: true, instrument: true, featured: true,
    id: ['Catu daya DC 12 V', 'Ikuti riak dari jembatan dioda sampai keluaran regulator.',
      'Sinus 15 Vrms, 50 Hz mewakili sekunder transformator. Jembatan menyearahkan kedua setengah siklus. Resistor seri 22 Ω membatasi arus pengisian, lalu C1 menyediakan arus selama tegangan sumber turun. VR1 menjaga keluaran di sekitar 12 V ketika masukan cukup tinggi.',
      'Jalankan hingga CH1 stabil. Baca Vmin, Vmax dan Vpp sebelum regulator. Pilih C1 dan uji 470 µF lalu 940 µF. Kembalikan 470 µF, ubah R2 ke 150 Ω, dan atur level trigger CH1 sekitar 14,2 V. Bandingkan bagian siklus saat status beralih dari Regulasi ke Dropout.'],
    en: ['12 V DC power supply', 'Follow the ripple from a bridge rectifier to the regulator output.',
      'A 15 Vrms, 50 Hz sine represents the transformer secondary. The bridge rectifies both half-cycles. The 22 Ω series resistor limits charging current. C1 supplies the load between peaks, and VR1 holds about 12 V when its input has enough headroom.',
      'Run until CH1 settles. Read the minimum, maximum and peak-to-peak values before the regulator. Select C1 and compare 470 µF with 940 µF. Restore 470 µF, set R2 to 150 Ω and set the CH1 trigger near 14.2 V. Compare regulation and dropout within the cycle.'],
    readings: [[['VR1 · regulasi', 'VR1 · regulation'], '≈ 12.00 V', '≈ 25.5 mA', '≈ 0.13 W'],
      [['Beban 150 Ω · dropout', '150 Ω load · dropout'], '≈ 11.69–11.99 V', '—', '—']],
    timing: { id: [['Riak VIN · 470 µF', '≈ 0,38 Vpp'], ['Riak VIN · 940 µF', '≈ 0,19 Vpp'], ['Frekuensi riak', '100 Hz']],
      en: [['VIN ripple · 470 µF', '≈ 0.38 Vpp'], ['VIN ripple · 940 µF', '≈ 0.19 Vpp'], ['Ripple frequency', '100 Hz']] },
    related: ['rectifier-half-wave', 'rectifier-full-wave']
  },
  {
    slug: 'rectifier-half-wave', type: 'rectifier', transient: true, instrument: true,
    id: ['Penyearah setengah gelombang', 'Lihat bagaimana satu dioda melewatkan satu setengah siklus.',
      'D1 menghantar saat masukan lebih positif daripada tegangan pada beban ditambah jatuh tegangan dioda. Dengan sumber 15 Vrms, resistor seri 22 Ω, dan beban 1 kΩ, puncak keluaran sekitar 20,07 V.',
      'Jalankan lalu ukur pulsa pada CH1. Periode keluarannya 20 ms. Pilih D1 untuk melihat tegangan dan arus saat setengah siklus berubah.'],
    en: ['Half-wave rectifier', 'See how one diode passes one half-cycle.',
      'D1 conducts when the input exceeds the load voltage plus the diode drop. With a 15 Vrms source, 22 Ω in series and a 1 kΩ load, the output peaks at about 20.07 V.',
      'Run and measure the pulses on CH1. The period is 20 ms. Select D1 to inspect voltage and current over the two half-cycles.'],
    readings: [['R2 · peak', '≈ 20.07 V', '≈ 20.07 mA', '≈ 0.403 W']],
    related: ['rectifier-full-wave', 'power-supply-12v']
  },
  {
    slug: 'rectifier-full-wave', type: 'rectifier', transient: true, instrument: true,
    id: ['Penyearah jembatan gelombang penuh', 'Empat dioda membuat kedua setengah siklus mengalir searah di beban.',
      'Dua dioda menghantar pada satu setengah siklus, dan pasangan lain menghantar pada setengah siklus berikutnya. Keluaran DC+ tetap positif relatif terhadap DC−. Pada sumber 50 Hz, pulsa keluaran berulang pada 100 Hz.',
      'Jalankan dan baca Vmax serta frekuensi pada CH1. Bandingkan dengan penyearah satu dioda. Untuk melihat sinus masukan, pasang probe dan referensi di kedua terminal AC dalam pengukuran terpisah.'],
    en: ['Full-wave bridge rectifier', 'Four diodes send both half-cycles through the load in the same direction.',
      'One pair of diodes conducts on each half-cycle. DC+ stays positive relative to DC−. A 50 Hz source produces pulses at 100 Hz.',
      'Run and read Vmax and frequency on CH1. Compare with the single-diode circuit. To view the input sine, use the two AC terminals as probe and reference in a separate measurement.'],
    readings: [['R2 · peak', '≈ 19.38 V', '≈ 19.38 mA', '≈ 0.376 W']],
    related: ['rectifier-half-wave', 'power-supply-12v']
  },
  {
    slug: 'opamp-inverting', type: 'amplifier', transient: true, instrument: true,
    id: ['Penguat op-amp inverting', 'Ukur penguatan dan pembalikan fase dengan umpan balik negatif.',
      'U1 membuffer referensi 6 V dari pembagi tegangan. U2 memakai resistor masukan 10 kΩ dan resistor umpan balik 20 kΩ. Untuk sinyal di sekitar 6 V, penguatan idealnya −2.',
      'Jalankan. Ukur Vpp di CH1 dan CH2. Gunakan kursor untuk membandingkan dua persilangan naik dengan level 6 V. Pada 10 Hz jaraknya sekitar 50 ms. Ganti R4 untuk mengubah penguatan.'],
    en: ['Inverting op-amp amplifier', 'Measure gain and phase reversal with negative feedback.',
      'U1 buffers the 6 V reference from a divider. U2 uses a 10 kΩ input resistor and a 20 kΩ feedback resistor. Around the 6 V reference, its ideal gain is −2.',
      'Run and measure Vpp on CH1 and CH2. Use the cursors to compare two rising crossings of 6 V. At 10 Hz they are about 50 ms apart. Change R4 to vary the gain.'],
    readings: [['CH1', '1 Vpp', '—', '—'], ['CH2', '≈ 2 Vpp', '—', '—']],
    related: ['opamp-non-inverting', 'opamp-comparator', 'opamp-voltage-follower']
  },
  {
    slug: 'opamp-non-inverting', type: 'amplifier', transient: true, instrument: true,
    id: ['Penguat op-amp non-inverting', 'Bandingkan penguatan sefase dan lihat clipping pada kedua rel suplai.',
      'U1 membuffer referensi 6 V. U2 memiliki resistor umpan balik 20 kΩ dan resistor 10 kΩ ke referensi. Penguatan sinyal di sekitar 6 V mendekati 3 dengan fase yang sama.',
      'Jalankan dan bandingkan Vpp pada kedua kanal. Pilih FG1, naikkan amplitudo dari 1 Vpp ke 6 Vpp, lalu periksa batas bawah dan atas pada CH2. Turunkan kembali amplitudo untuk melihat bentuk sinus utuh.'],
    en: ['Non-inverting op-amp amplifier', 'Measure in-phase gain and see clipping at both supply rails.',
      'U1 buffers the 6 V reference. U2 has a 20 kΩ feedback resistor and a 10 kΩ resistor to the reference. The gain around 6 V is about 3 with the same phase.',
      'Run and compare Vpp on both channels. Select FG1, increase amplitude from 1 Vpp to 6 Vpp and inspect both limits on CH2. Reduce the amplitude to restore the full sine wave.'],
    readings: [['CH1', '1 Vpp', '—', '—'], ['CH2', '≈ 3 Vpp', '—', '—']],
    related: ['opamp-inverting', 'opamp-comparator', 'opamp-voltage-follower']
  }
];

function scopeAt(circuit, ch1, ch2, reference, settings) {
  circuit.scope = { ...emptyScope(), ch1, ch2, reference, ch1Div: 5, ch2Div: 5, ...settings };
  circuit.meter = { ...emptyMeter(), red: ch2 ?? ch1, black: reference };
}

function buildRectifier(circuit, lesson, { add, join, line }) {
  const filter = lesson.type === 'power';
  const half = lesson.slug === 'rectifier-half-wave';
  const fg = add('generator', 90, 219, 90);
  Object.assign(circuit.components.find(item => item.id === fg).signal, { frequency: 50, amplitude: 30 * Math.SQRT2 });
  const series = add('resistor', 168, 143, 0, 22);
  const acA = join('ac-a', 265, 235);
  line(`${fg}:p`, join('source-a', 90, 143), `${series}:a`);
  line(`${series}:b`, join('ac-feed', 220, 235), acA);
  const rectified = join('dc-positive', 502, 94);
  const negative = join('dc-negative', filter ? 625 : 579, 370);
  const ground = add('ground', filter ? 625 : 579, 430);
  line(negative, `${ground}:g`);
  const d1 = add('diode', 265, 170, 270);
  line(acA, `${d1}:a`); line(`${d1}:k`, join('rectified-a', 265, 94), rectified);
  if (half) {
    line(`${fg}:n`, join('ac-b', 90, 370), negative);
  } else {
    const d2 = add('diode', 425, 170, 270);
    const d3 = add('diode', 265, 300, 270);
    const d4 = add('diode', 425, 300, 270);
    const acB = join('ac-b', 425, 235);
    line(`${fg}:n`, join('source-b', 90, 414), join('ac-return', 348, 414), join('ac-branch', 348, 235), acB);
    line(acB, `${d2}:a`); line(`${d2}:k`, join('rectified-b', 425, 94), rectified);
    line(negative, join('bridge-low-b', 425, 370), join('bridge-low-a', 265, 370), `${d3}:a`);
    line('@bridge-low-b', `${d4}:a`);
    line(`${d3}:k`, acA); line(`${d4}:k`, acB);
  }
  if (filter) {
    const cap = add('capacitor', 502, 230, 90);
    circuit.components.find(item => item.id === cap).microfarads = 470;
    const vr = add('regulator', 625, 132);
    const load = add('resistor', 775, 239, 90, 470);
    const output = join('regulated-output', 775, 132);
    line(rectified, `${cap}:a`); line(`${cap}:b`, join('filter-return', 502, 370), negative);
    line(rectified, join('regulator-input', 530, 132), `${vr}:high`);
    line(`${vr}:out`, output, `${load}:a`); line(`${vr}:low`, negative);
    line(`${load}:b`, join('load-return', 775, 370), negative);
    scopeAt(circuit, rectified, output, negative, { level: 17.15, timeDiv: .005 });
  } else {
    const load = add('resistor', 579, 239, 90);
    line(rectified, join('load-top', 579, 94), `${load}:a`); line(`${load}:b`, negative);
    scopeAt(circuit, rectified, null, negative, { level: 10, timeDiv: .005, ch1Div: 10 });
  }
}

function buildAmplifier(circuit, lesson, { add, join, line }) {
  const inverting = lesson.slug === 'opamp-inverting';
  const battery = add('battery', 80, 278, 90);
  const ground = add('ground', 460, 510);
  const power = join('supply', 80, 64), low = join('reference', 460, 453);
  line(`${battery}:p`, power);
  line(`${battery}:n`, join('return', 80, 453), low, `${ground}:g`);
  const supplyAt = (id, x) => { const node = join(id, x, 64); line(power, node); return node; };
  const returnAt = (id, x) => { const node = join(id, x, 453); line(low, node); return node; };
  const top = add('resistor', 205, 155, 90, 10000), bottom = add('resistor', 205, 365, 90, 10000);
  const divider = join('divider', 205, 259);
  const buffer = add('opamp', 352, 177);
  const bias = join('bias-6v', 477, 177);
  line(supplyAt('divider-supply', 205), `${top}:a`); line(`${top}:b`, divider, `${bottom}:a`);
  line(`${bottom}:b`, returnAt('divider-return', 205)); line(divider, `${buffer}:plus`);
  line(supplyAt('buffer-supply', 352), `${buffer}:high`); line(`${buffer}:low`, returnAt('buffer-return', 352));
  line(`${buffer}:out`, bias);
  line(bias, join('buffer-out', 477, 266), join('buffer-feedback', 256, 266), join('buffer-in', 256, 201), `${buffer}:minus`);
  const fg = add('generator', 389, 365, 90);
  Object.assign(circuit.components.find(item => item.id === fg).signal, { frequency: 10, offset: 6, amplitude: 1 });
  const input = join('signal-in', 389, 301);
  line(`${fg}:p`, input); line(`${fg}:n`, returnAt('signal-return', 394));
  const amp = add('opamp', 725, 244);
  const inputResistor = add('resistor', 553, 347, 0, 10000);
  const feedback = add('resistor', 728, 381, 0, 20000);
  const output = join('signal-out', 851, 244), summing = join('feedback-in', 623, 268);
  const load = add('resistor', 851, 344, 90, 10000);
  line(supplyAt('amplifier-supply', 725), `${amp}:high`); line(`${amp}:low`, returnAt('amplifier-return', 725));
  line(`${inputResistor}:b`, summing, `${amp}:minus`);
  line(summing, join('feedback-feed', 623, 381), `${feedback}:a`);
  line(`${feedback}:b`, join('feedback-out', 819, 381), output);
  line(`${amp}:out`, output, `${load}:a`); line(`${load}:b`, returnAt('load-return', 851));
  if (inverting) {
    line(input, `${inputResistor}:a`); line(bias, `${amp}:plus`);
  } else {
    line(bias, `${inputResistor}:a`); line(input, join('plus-feed', 609, 220), `${amp}:plus`);
  }
  scopeAt(circuit, input, output, low, { timeDiv: .02, level: 6 });
}

export function buildPowerExample(circuit, lesson, layout) {
  if (lesson.type === 'amplifier') buildAmplifier(circuit, lesson, layout);
  else buildRectifier(circuit, lesson, layout);
}
