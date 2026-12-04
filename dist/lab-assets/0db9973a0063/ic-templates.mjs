import { emptyMeter } from './model.mjs';
import { emptyScope } from './scope.mjs';

export const icTemplates = [
  {
    slug: '555-enabled-blink', type: 'timer', transient: true, instrument: true, featured: true,
    en: ['555 LED blinker with an enable switch', 'Compare the timer pulse and the AND-gate output on two scope channels.',
      'A 12 V timer charges through 10 kΩ + 47 kΩ and discharges through 47 kΩ. With 10 µF, the timing capacitor cycles between 4 V and 8 V after startup. The AND gate passes the timer pulse to the LED when Enable is on.',
      'Run until two full cycles appear. Compare the timer on CH1 with the LED drive on CH2. While CH1 is high, pause and turn Enable off. The LED goes dark while the timer keeps its phase. Turn Enable back on, then reset with 20 µF and try 500 ms/div to compare periods.'],
    id: ['LED berkedip dengan IC 555 dan sakelar izin', 'Bandingkan pulsa timer dan keluaran AND pada dua kanal osiloskop.',
      'Timer 12 V mengisi kapasitor melalui 10 kΩ + 47 kΩ dan mengosongkannya melalui 47 kΩ. Dengan 10 µF, tegangan kapasitor bolak-balik antara 4 V dan 8 V setelah pengisian awal. Gerbang AND meneruskan pulsa ke LED ketika izin aktif.',
      'Jalankan sampai dua siklus penuh terlihat. Bandingkan timer di CH1 dengan penggerak LED di CH2. Saat CH1 HIGH, jeda lalu matikan izin. LED padam dan fase timer tetap tersimpan. Aktifkan izin kembali, lalu ulangi dengan 20 µF dan 500 ms/div untuk membandingkan periode.'],
    readings: [[['Kapasitor pewaktu', 'Timing capacitor'], '4–8 V', '—', '—'], [['LED saat HIGH', 'LED during HIGH'], '≈ 2 V', '≈ 4.55 mA', '≈ 9.09 mW']],
    timing: { id: [['HIGH pertama', '626,2 ms'], ['HIGH / LOW stabil', '395,1 / 325,8 ms'], ['Periode / duty cycle', '720,9 ms / 54,8%'], ['Periode dengan 20 µF', '1.441,7 ms']],
      en: [['First HIGH', '626.2 ms'], ['Steady HIGH / LOW', '395.1 / 325.8 ms'], ['Period / duty cycle', '720.9 ms / 54.8%'], ['Period at 20 µF', '1,441.7 ms']] }
  },
  {
    slug: '555-single-pulse', type: 'timer', transient: true, instrument: true,
    en: ['Single pulse with a 555 timer', 'Use a falling trigger to produce one timed pulse.',
      'The trigger goes below 4 V. The output goes high while the 10 µF capacitor charges through 100 kΩ, and returns low when the capacitor reaches 8 V. The educational latch re-arms after the trigger returns high. Reset takes priority over the other inputs.',
      'Use Step to reach 0.5 s. Press Trigger and step to 0.6 s, then release it. Run until the scope captures the full pulse. Compare CH1 with the capacitor voltage on CH2.'],
    id: ['Pulsa tunggal 555', 'Gunakan tepi turun pemicu untuk menghasilkan satu pulsa berwaktu.',
      'Saat pemicu turun di bawah 4 V, keluaran menjadi HIGH. Kapasitor 10 µF mengisi melalui 100 kΩ sampai mencapai 8 V, lalu keluaran kembali LOW. Latch pada model ini siap dipicu lagi setelah pemicu kembali HIGH. RESET mendapat prioritas atas masukan lain.',
      'Gunakan Langkah sampai 0,5 s. Tekan Picu, maju ke 0,6 s, lalu lepaskan pemicu. Jalankan sampai osiloskop menangkap pulsa lengkap. Bandingkan CH1 dengan tegangan kapasitor di CH2.'],
    readings: [[['Ambang pemicu', 'Trigger threshold'], '4 V', '—', '—'], [['Ambang akhir pulsa', 'End-of-pulse threshold'], '8 V', '—', '—']],
    timing: { id: [['Lebar satu pulsa', '1.098,6 ms']], en: [['Single-pulse width', '1,098.6 ms']] }
  },
  {
    slug: 'opamp-comparator', type: 'opamp', transient: true, instrument: true,
    en: ['Op-amp comparator', 'Compare a changing input against a 6 V reference.',
      'A 1 Hz sine ranges from 4 V to 8 V. Equal resistors set the inverting input at 6 V, half the supply. The output is close to 12 V above the reference and close to 0 V below it.',
      'Run the example and compare both scope channels. Change either resistor in the reference divider and see where the output now changes state.'],
    id: ['Komparator op-amp', 'Bandingkan sinyal yang berubah terhadap referensi 6 V.',
      'Sinus 1 Hz bergerak antara 4 V dan 8 V. Dua resistor yang sama memberi masukan inverting 6 V, yaitu setengah suplai. Keluaran mendekati 12 V ketika sinyal di atas referensi dan 0 V ketika di bawahnya.',
      'Jalankan contoh lalu bandingkan kedua kanal osiloskop. Ubah salah satu resistor pembagi referensi dan amati titik peralihan keluaran.'],
    readings: [['VIN = 4 V', '≈ 0 V', '—', '—'], ['VIN = 8 V', '≈ 12 V', '—', '—']]
  },
  {
    slug: 'opamp-voltage-follower', type: 'opamp', transient: true, instrument: true,
    en: ['Op-amp voltage follower', 'See how negative feedback makes the output track the input.',
      'The output connects to the inverting input. The op-amp drives the output so it is close to the signal on the non-inverting input. Both scope channels use the same ground.',
      'Run the example. Use the same Volt/div for both channels and compare the traces as the input varies from 4 V to 8 V. Select U1 to inspect the input and output voltages.'],
    id: ['Voltage follower op-amp', 'Amati bagaimana umpan balik negatif membuat keluaran mengikuti masukan.',
      'Keluaran dihubungkan ke masukan inverting. Op-amp mengatur keluarannya agar mendekati sinyal pada masukan non-inverting. Kedua kanal osiloskop memakai ground yang sama.',
      'Jalankan contoh. Samakan Volt/div kedua kanal lalu bandingkan kurva saat masukan bergerak dari 4 V ke 8 V. Pilih U1 untuk memeriksa tegangan masukan dan keluaran.'],
    readings: [['VIN = 4 V', '≈ 4 V', '—', '—'], ['VIN = 8 V', '≈ 8 V', '—', '—']]
  },
  {
    slug: 'logic-truth-table', type: 'logic',
    en: ['Logic gate truth table', 'Toggle the two inputs and watch an XOR gate drive an LED.',
      'XOR gives HIGH when exactly one input is HIGH. Each switch sends one input to the supply when closed and a pull-down resistor sets it to LOW when open.',
      'Test 00, 01, 10 and 11. Read the output state on U1 and compare the LED with the truth table. The palette also has NOT, AND, OR, NAND and NOR.'],
    id: ['Tabel kebenaran gerbang logika', 'Ubah dua masukan dan amati keluaran XOR pada LED.',
      'XOR menghasilkan HIGH ketika tepat satu masukan HIGH. Sakelar tertutup menghubungkan masukan ke suplai dan resistor pull-down menetapkan LOW ketika sakelar terbuka.',
      'Uji 00, 01, 10, dan 11. Baca keluaran U1 lalu cocokkan LED dengan tabel kebenaran. Palet juga menyediakan NOT, AND, OR, NAND, dan NOR.'],
    readings: [['A=0, B=0', '0 V', '0 mA', '0 mW'], ['A=0, B=1', '≈ 12 V', '≈ 4.55 mA', '—'],
      ['A=1, B=0', '≈ 12 V', '≈ 4.55 mA', '—'], ['A=1, B=1', '0 V', '0 mA', '0 mW']]
  }
];

export function buildICExample(circuit, lesson, { add, join, line }) {
  const b = add('battery', 80, 248, 90);
  const ground = add('ground', 285, 486);
  const power = join('supply', 80, 64), returnPoint = join('return', 80, 453), low = join('reference', 285, 453);
  line(`${b}:p`, power); line(`${b}:n`, returnPoint, low, `${ground}:g`);
  const supplyAt = (id, x, y = 64) => {
    const node = join(id, x, y);
    line(power, node);
    return node;
  };
  const returnAt = (id, x, y = 453) => {
    const node = join(id, x, y);
    line(low, node);
    return node;
  };
  const configure = (ch1, ch2, settings = {}) => {
    circuit.scope = { ...emptyScope(), ch1, ch2, reference: low, timeDiv: .2, ch1Div: 5, ch2Div: 5, level: 6, ...settings };
    circuit.meter = { ...emptyMeter(), red: ch2 ?? ch1, black: low };
  };
  if (lesson.type === 'timer') {
    const astable = lesson.slug === '555-enabled-blink';
    const timer = add('timer555', 313, 264);
    const charging = add('resistor', 440, 133, 90, astable ? 10000 : 100000);
    const cap = add('capacitor', 174, 370, 90);
    circuit.components.find(item => item.id === cap).microfarads = 10;
    const top = supplyAt('timer-supply', 406);
    const timing = join('timing', 174, 283);
    const dis = join('discharge', 440, 241);
    line(top, `${timer}:high`);
    line(power, join('reset-rail', 215, 64), join('reset-feed', 215, 195), `${timer}:reset`);
    line(`${timer}:low`, returnAt('timer-return', 401));
    line(top, `${charging}:a`); line(`${charging}:b`, dis, `${timer}:dis`);
    line(timing, `${timer}:thr`); line(timing, `${cap}:a`); line(`${cap}:b`, returnAt('capacitor-return', 174));
    if (astable) {
      const rb = add('resistor', 314, 110, 0, 47000);
      line(timing, join('timing-return', 174, 110), `${rb}:a`);
      line(`${rb}:b`, join('dis-feed', 478, 110), join('dis-return', 478, 241), dis);
      line(timing, `${timer}:trig`);
      const gate = add('and', 576, 289);
      const permission = add('switch', 578, 149);
      const pullDown = add('resistor', 502, 376, 90, 10000);
      const limit = add('resistor', 671, 333, 90, 2200);
      const led = add('led', 671, 435, 90);
      const input = join('enable', 494, 324);
      const gateRail = supplyAt('logic-supply', 576);
      line(gateRail, `${gate}:high`);
      line(gateRail, join('switch-supply', 511, 149), `${permission}:a`);
      line(`${permission}:b`, join('enable-loop', 645, 149), join('enable-return', 645, 201), join('enable-top', 494, 201), input);
      line(input, `${pullDown}:a`); line(input, `${gate}:b`);
      line(`${pullDown}:b`, returnAt('enable-low', 502));
      line(`${gate}:low`, returnAt('logic-return', 576)); line(`${timer}:out`, `${gate}:a`);
      line(`${gate}:out`, `${limit}:a`); line(`${limit}:b`, `${led}:a`);
      line(`${led}:k`, returnAt('led-return', 671, 517));
      configure(`${timer}:out`, `${gate}:out`);
    } else {
      const trigger = add('switch', 514, 294);
      circuit.components.find(item => item.id === trigger).closed = false;
      const pullUp = add('resistor', 587, 202, 90, 10000);
      const input = join('trigger', 586, 293);
      line(timing, join('threshold-discharge', 174, 126), join('dis-loop', 493, 126), join('dis-input', 493, 241), dis);
      line(supplyAt('trigger-supply', 587), `${pullUp}:a`);
      line(`${pullUp}:b`, input, `${trigger}:b`); line(`${trigger}:a`, returnAt('trigger-return', 454));
      line(input, join('trigger-turn', 586, 342), join('trigger-route', 121, 342), join('trigger-entry', 121, 241), `${timer}:trig`);
      configure(`${timer}:out`, timing);
    }
    return;
  }
  if (lesson.type === 'opamp') {
    const amp = add('opamp', 430, 245);
    const fg = add('generator', 180, 294, 90);
    Object.assign(circuit.components.find(item => item.id === fg).signal, { frequency: 1, offset: 6, amplitude: 4 });
    const input = join('input', 180, 217);
    line(`${fg}:p`, input, `${amp}:plus`);
    line(`${fg}:n`, returnAt('signal-return', 180));
    line(supplyAt('amplifier-supply', 430), `${amp}:high`);
    line(`${amp}:low`, returnAt('amplifier-return', 430));
    if (lesson.slug === 'opamp-comparator') {
      const top = add('resistor', 280, 155, 90, 10000);
      const bottom = add('resistor', 280, 360, 90, 10000);
      const middle = join('setpoint', 280, 280);
      line(supplyAt('divider-supply', 280), `${top}:a`);
      line(`${top}:b`, middle, `${bottom}:a`); line(middle, `${amp}:minus`);
      line(`${bottom}:b`, returnAt('divider-return', 280));
    } else line(`${amp}:out`, join('feedback-out', 554, 245), join('feedback-top', 554, 359),
      join('feedback-return', 329, 359), join('feedback-in', 329, 269), `${amp}:minus`);
    configure(input, `${amp}:out`, { ch1Div: 2, ch2Div: 2 });
    return;
  }
  const gate = add('xor', 454, 248);
  const r1 = add('resistor', 225, 351, 90, 10000);
  const r2 = add('resistor', 319, 351, 90, 10000);
  const first = add('switch', 205, 145);
  const second = add('switch', 205, 267);
  for (const id of [first, second]) circuit.components.find(item => item.id === id).closed = false;
  const inputA = join('input-a', 272, 221), inputB = join('input-b', 319, 290);
  const switchRail = join('switch-feed', 134, 64);
  line(power, switchRail, join('a-feed', 134, 145), `${first}:a`);
  line('@a-feed', join('b-feed', 134, 267), `${second}:a`);
  line(`${first}:b`, inputA, `${gate}:a`); line(inputA, `${r1}:a`);
  line(`${second}:b`, inputB, `${gate}:b`); line(inputB, `${r2}:a`);
  line(`${r1}:b`, returnAt('input-a-return', 225)); line(`${r2}:b`, returnAt('input-b-return', 319));
  line(supplyAt('xor-supply', 454), `${gate}:high`);
  line(`${gate}:low`, returnAt('xor-return', 454));
  const limit = add('resistor', 562, 248, 0, 2200);
  const led = add('led', 642, 350, 90);
  line(`${gate}:out`, `${limit}:a`); line(`${limit}:b`, `${led}:a`);
  line(`${led}:k`, returnAt('indicator-return', 642));
  circuit.meter = { ...emptyMeter(), red: `${gate}:out`, black: low };
}
