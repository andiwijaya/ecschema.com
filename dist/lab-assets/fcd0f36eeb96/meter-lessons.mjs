import { emptyMeter, erase, meterPort } from './model.mjs';
import { templateCircuit } from './templates.mjs';

export const meterLessons = [
  {
    mode: 'voltage', template: 'ohms-law',
    en: { title: 'Measure a 12 V battery', step: 'Choose DC voltage and use V/Ω. Tap B1 + with the red probe and B1 − with COM. Swap the leads to see −12 V.' },
    id: { title: 'Ukur tegangan baterai 12 V', step: 'Pilih Tegangan DC dan gunakan V/Ω. Ketuk B1 + dengan probe merah dan B1 − dengan COM. Tukar probe untuk melihat −12 V.' }
  },
  {
    mode: 'current', template: 'switch',
    en: { title: 'Measure 12 mA in series', step: 'Remove the horizontal wire between the top-left corner and R1 terminal A. Choose DC current and A/mA. Put red on the corner and COM on R1 terminal A. Open S1 to see the current fall to zero.' },
    id: { title: 'Ukur arus seri 12 mA', step: 'Lepas kabel mendatar antara pojok kiri atas dan terminal A R1. Pilih Arus DC dan A/mA. Pasang probe merah ke pojok tersebut dan COM ke terminal A R1. Buka S1 untuk melihat arus turun ke nol.' }
  },
  {
    mode: 'resistance', template: 'parallel',
    en: { title: 'Measure two resistors in parallel', step: 'The battery is disconnected. Choose Resistance and use V/Ω. Put the probes on terminals A and B of R1. The two 1 kΩ resistors together measure 500 Ω.' },
    id: { title: 'Ukur dua resistor paralel', step: 'Baterai sudah dilepas. Pilih Resistansi dan gunakan V/Ω. Pasang probe ke terminal A dan B pada R1. Kedua resistor 1 kΩ menghasilkan 500 Ω.' }
  },
  {
    mode: 'continuity', template: 'switch',
    en: { title: 'Test switch continuity', step: 'Choose Continuity and use V/Ω. Attach the probes to S1 terminals A and B. Toggle S1 and compare 0 Ω when closed with OL when open.' },
    id: { title: 'Uji kontinuitas sakelar', step: 'Pilih Kontinuitas dan gunakan V/Ω. Pasang probe di terminal A dan B pada S1. Ubah posisi S1 dan bandingkan 0 Ω saat tertutup dengan OL saat terbuka.' }
  },
  {
    mode: 'diode', template: 'diode-bias',
    en: { title: 'Test a silicon diode in both directions', step: 'The supply and the cathode wire are removed. Choose Diode test and V/Ω. Put the red lead on D1 anode and COM on cathode. Swap the leads to compare about 0.7 V with OL.' },
    id: { title: 'Uji dioda silikon dalam dua arah', step: 'Suplai dan kabel katoda sudah dilepas. Pilih Uji Dioda dan V/Ω. Pasang probe merah pada anoda D1 dan COM pada katoda. Tukar probe untuk membandingkan sekitar 0,7 V dengan OL.' }
  }
];

export function meterLessonCircuit(lesson, language) {
  const circuit = templateCircuit(lesson.template, language);
  circuit.name = lesson[language].title;
  circuit.meter = { ...emptyMeter(), mode: lesson.mode, port: meterPort(lesson.mode) };
  if (['resistance', 'continuity', 'diode'].includes(lesson.mode)) erase(circuit, 'component', 'B1');
  if (lesson.mode === 'diode') circuit.wires = circuit.wires.filter(w => w.a !== 'D1:k' && w.b !== 'D1:k');
  if (lesson.mode === 'resistance') {
    circuit.components.find(item => item.id === 'R2').ohms = 1000;
    circuit.probe = { p: null, n: null };
  }
  return circuit;
}
