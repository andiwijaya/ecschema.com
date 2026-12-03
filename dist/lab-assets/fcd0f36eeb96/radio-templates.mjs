import { emptyMeter } from './model.mjs';
import { emptyScope } from './scope.mjs';

const amSource = carrier => [[carrier, 12], [carrier - 1, 2.4], [carrier + 1, 2.4]];
// A 24 Hz sine phase-modulated at 2 Hz with index 1, through the third Bessel sideband pair.
// Each value is signed peak-to-peak voltage. A negative value reverses the generator leads.
const fmSource = [[24, 9.1824], [22, -5.2806], [26, 5.2806], [20, 1.3788], [28, 1.3788], [18, -.2347], [30, .2347]];
export const radioAssemblySearch = '?circuit=radio-mw-am&setup=assembly';

export const radioTemplates = [
  {
    slug: 'radio-mw-am', type: 'radio', transient: true, instrument: true,
    source: amSource(15), tuning: 112.6, triggerLevel: 4,
    id: ['Radio MW · Detektor AM', 'Ikuti sinyal dari rangkaian tuning LC sampai keluaran detektor.',
      'Tiga generator menyusun sinyal AM uji dengan pembawa 15 Hz dan modulasi 1 Hz. L1 dan C1 memilih pembawa. D1, C2, dan R2 mengambil selubung amplitudonya. R3 dan C3 mengurangi sisa pembawa sebelum CH2. Frekuensi simulasi diskalakan untuk Virtual Lab.',
      'Jalankan sampai waktu simulasi 3 s. Bandingkan CH1 sebelum D1 dengan CH2 sesudah filter. Buka S1 untuk meniru sambungan putus. CH1 masih bergerak, sementara tegangan CH2 mendekati nol setelah kapasitor kosong. Jika jejak CH2 tertahan, pindahkan trigger ke CH1 dan atur level 0 V. Tutup S1 untuk memulihkan sinyal.'],
    en: ['MW radio · AM envelope detector', 'Trace the signal from the LC tuner to the detector output.',
      'Three generators form an AM test signal with a 15 Hz carrier and 1 Hz modulation. L1 and C1 select the carrier. D1, C2, and R2 recover the amplitude envelope. R3 and C3 reduce the remaining carrier before CH2. The frequencies are scaled for the Virtual Lab.',
      'Run to 3 s of simulated time. Compare CH1 before D1 with CH2 after the filter. Open S1 to simulate a broken connection. CH1 still shows a signal, while CH2 drops towards zero as the capacitors discharge. If the CH2 trace is held, switch the trigger to CH1 at 0 V. Close S1 to restore the signal.'],
    timing: { id: [['Pembawa uji', '15 Hz'], ['Keluaran CH2', '≈ 1 Hz · 2,77 Vpp']],
      en: [['Test carrier', '15 Hz'], ['CH2 output', '≈ 1 Hz · 2.77 Vpp']] },
    related: ['radio-sw-tuning', 'radio-fm-slope', 'diode-bias']
  },
  {
    slug: 'radio-sw-tuning', type: 'radio', transient: true, instrument: true,
    source: amSource(28), tuning: 32.3, triggerLevel: 4,
    id: ['Radio SW · Penalaan AM', 'Ubah kapasitor tuning dan ukur pengaruhnya pada sinyal yang diterima.',
      'Pembawa AM 28 Hz mewakili sinyal gelombang pendek pada skala simulasi. Dengan L1 bernilai 1 H dan C1 bernilai 32,3 µF, tangki LC beresonansi di sekitar pembawa dan detektor memulihkan modulasi 1 Hz.',
      'Jalankan sampai waktu simulasi 3 s. Catat Vpp CH2. Ubah C1 ke 112,6 µF dan ulang dari 0 s untuk meniru tuning yang meleset. Gunakan trigger CH1 di 0 V dan amati turunnya amplitudo pada kedua kanal. Kembalikan C1 ke 32,3 µF.'],
    en: ['SW radio · AM tuning', 'Change the tuning capacitor and measure how the received signal changes.',
      'A 28 Hz AM carrier represents a shortwave signal on the simulation scale. With L1 at 1 H and C1 at 32.3 µF, the LC tank resonates near the carrier and the detector recovers the 1 Hz modulation.',
      'Run to 3 s of simulated time. Record the CH2 peak-to-peak voltage. Change C1 to 112.6 µF and run again from 0 s to simulate mistuning. Trigger on CH1 at 0 V and observe the reduced amplitude on both channels. Restore C1 to 32.3 µF.'],
    timing: { id: [['Pembawa uji', '28 Hz'], ['Keluaran CH2 saat tertala', '≈ 1 Hz · 3,53 Vpp']],
      en: [['Test carrier', '28 Hz'], ['CH2 output when tuned', '≈ 1 Hz · 3.53 Vpp']] },
    related: ['radio-mw-am', 'radio-fm-slope']
  },
  {
    slug: 'radio-fm-slope', type: 'radio', transient: true, instrument: true,
    source: fmSource, tuning: 32.3, triggerLevel: 3,
    id: ['Radio FM · Detektor lereng', 'Ubah perubahan frekuensi menjadi perubahan tegangan dengan rangkaian LC dan dioda.',
      'Tujuh generator mendekati sinyal FM uji dengan pembawa 24 Hz, simpangan ±2 Hz, dan nada 2 Hz pada skala simulasi. C1 dan L1 ditala di sekitar 28 Hz. Pada lereng resonansi, perubahan frekuensi mengubah amplitudo di CH1. D1 dan filter RC memulihkan nada di CH2.',
      'Jalankan sampai waktu simulasi 3 s. Catat frekuensi dan Vpp CH2. Atur C1 ke 44 µF untuk mendekatkan resonansi ke pusat pembawa. Gunakan trigger CH1 di 0 V untuk melihat keluaran CH2 yang mengecil. Kembalikan C1 ke 32,3 µF.'],
    en: ['FM radio · Slope detector', 'Use an LC tuner and a diode to turn frequency changes into voltage changes.',
      'Seven generators approximate an FM test signal with a 24 Hz carrier, ±2 Hz deviation, and a 2 Hz tone on the simulation scale. C1 and L1 are tuned near 28 Hz. On the slope of the resonance, frequency changes become amplitude changes at CH1. D1 and the RC filter recover the tone at CH2.',
      'Run to 3 s of simulated time. Record the CH2 frequency and peak-to-peak voltage. Set C1 to 44 µF to bring resonance close to the carrier center. Trigger on CH1 at 0 V to view the smaller CH2 output. Restore C1 to 32.3 µF.'],
    timing: { id: [['Pembawa uji', '24 Hz'], ['Keluaran CH2', '≈ 2 Hz · 1,28 Vpp']],
      en: [['Test carrier', '24 Hz'], ['CH2 output', '≈ 2 Hz · 1.28 Vpp']] },
    related: ['radio-mw-am', 'radio-sw-tuning', 'rc-low-pass']
  }
];

const circuitTop = 132;

function buildRadioSource(circuit, lesson, { add, join, line }) {
  const sourceX = 110;
  const sourceBottom = circuitTop + (lesson.source.length - 1) * 110;
  const ground = add('ground', sourceX, sourceBottom + 100) + ':g';
  let source = ground;
  for (const [index, [frequency, amplitude]] of lesson.source.entries()) {
    const generator = add('generator', sourceX, sourceBottom - index * 110, amplitude < 0 ? 270 : 90);
    const item = circuit.components.at(-1);
    Object.assign(item.signal, { frequency, amplitude: Math.abs(amplitude) });
    line(source, generator + (amplitude < 0 ? ':p' : ':n'));
    source = generator + (amplitude < 0 ? ':n' : ':p');
  }
  const input = join('input', 165, circuitTop);
  line(source, join('signal-feed-top', sourceX, 58), join('signal-feed', 165, 58), input);
  return { input, ground };
}

function radioScope(lesson, reference) {
  return { ...emptyScope(), reference, timeDiv: .2, ch1Div: 2, ch2Div: 2, trigger: 'ch2', level: lesson.triggerLevel };
}

export function buildRadioAssembly(circuit, lesson, layout) {
  const { ground } = buildRadioSource(circuit, lesson, layout);
  circuit.scope = radioScope(lesson, ground);
}

export function buildRadioExample(circuit, lesson, layout) {
  const { add, join, line } = layout;
  const { input } = buildRadioSource(circuit, lesson, layout);
  const top = circuitTop;
  const outputGround = add('ground', 720, 426);
  const feed = add('resistor', 235, top, 0, 550);
  const coil = add('inductor', 350, 253, 90);
  const tuning = add('capacitor', 460, 253, 90);
  circuit.components.at(-1).microfarads = lesson.tuning;
  const isolator = add('switch', 565, top);
  const diode = add('diode', 678, top);
  const load = add('resistor', 775, 253, 90, 22000);
  const envelope = add('capacitor', 880, 253, 90);
  circuit.components.at(-1).microfarads = 4.7;
  const filter = add('resistor', 993, top, 0, 47000);
  const filtered = add('capacitor', 1106, 253, 90);
  circuit.components.at(-1).microfarads = 1.5;
  const tank = join('tank', 350, top);
  const tunerCap = join('tuning', 460, top);
  const detector = join('detector', 775, top);
  const detectorCap = join('detector-cap', 880, top);
  const output = join('recovered', 1106, top);
  const returnY = 366;
  const coilReturn = join('coil-return', 350, returnY);
  const tuningReturn = join('tuning-return', 460, returnY);
  const common = join('common', 720, returnY);
  const loadReturn = join('load-return', 775, returnY);
  const detectorReturn = join('detector-return', 880, returnY);
  const filterReturn = join('filter-return', 1106, returnY);

  line(input, feed + ':a');
  line(feed + ':b', tank, tunerCap, isolator + ':a');
  line(tank, coil + ':a');
  line(tunerCap, tuning + ':a');
  line(isolator + ':b', diode + ':a');
  line(diode + ':k', detector, detectorCap, filter + ':a');
  line(detector, load + ':a');
  line(detectorCap, envelope + ':a');
  line(filter + ':b', output, filtered + ':a');
  line(coil + ':b', coilReturn, tuningReturn, common, loadReturn, detectorReturn, filterReturn, filtered + ':b');
  line(tuning + ':b', tuningReturn);
  line(outputGround + ':g', common);
  line(load + ':b', loadReturn);
  line(envelope + ':b', detectorReturn);
  circuit.scope = { ...radioScope(lesson, common), ch1: tank, ch2: output };
  circuit.meter = { ...emptyMeter(), red: output, black: common };
}
