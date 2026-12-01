import { classABSlug, classBSlug } from '../lab-assets/class-ab-templates.mjs';

export const classABModuleIds = ['push-pull', 'crossover-distortion', 'bias', 'clipping', 'troubleshooting', 'assembly'];
export const classABModuleExamples = [classBSlug, classBSlug, classABSlug, classABSlug, classABSlug, classABSlug];

export const classABParts = [
  ['B3', 'battery', .74, 180], ['B4', 'battery', .74], ['Q1', 'npn'], ['Q2', 'pnp'],
  ['R1', 'resistor', 220], ['R2', 'resistor', 220], ['R3', 'resistor', 10],
  ['R4', 'resistor', 10, 180], ['R5', 'resistor', 220, 90], ['S1', 'switch', true, 180]
];

export const classABWiring = [
  ['B1:p', 'Q1:c'], ['B2:n', 'Q2:c'], ['T1:c', 'B3:n', 'B4:p'],
  ['B3:p', 'R1:a'], ['B4:n', 'R2:a'], ['R1:b', 'Q1:b'], ['R2:b', 'Q2:b'],
  ['Q1:e', 'R3:a'], ['R3:b', 'R5:a', 'S1:a'], ['S1:b', 'R4:a'],
  ['R4:b', 'Q2:e'], ['R5:b', 'G1:g']
];

function assemblyTables(lang, { left, right, top, bottom, closed }) {
  const orientation = new Map(classABParts.map(([id, , , rotation = 0]) => [id, rotation]));
  const terminal = endpoint => {
    const [id, pin] = endpoint.split(':');
    if (pin === 'g') return id;
    if (id.startsWith('Q') || id.startsWith('T')) return id + ' ' + pin.toUpperCase();
    if (id.startsWith('B')) return id + (pin === 'p' ? ' +' : ' −');
    const rotation = orientation.get(id);
    const [a, b] = rotation === 90 ? [top, bottom] : rotation === 180 ? [right, left] : [left, right];
    return id + ' ' + (pin === 'a' ? a : b);
  };
  const volts = new Intl.NumberFormat(lang).format(.74) + ' V';
  return {
    parts: classABParts.map(([id, type, value]) => [
      id, type === 'battery' ? volts : type === 'resistor' ? value + ' Ω' : type === 'switch' ? closed : type.toUpperCase()
    ]),
    wiring: classABWiring.map(([from, ...to]) => [terminal(from), to.map(terminal).join(', ')])
  };
}

export const classABCourse = {
  id: {
    title: 'Amplifier Kelas AB',
    intro: 'Latihan lanjutan Montir Amplifier. Bandingkan push-pull kelas B dan AB, ukur arus diam serta distorsi, lalu rakit tingkat keluaran AB mono di Virtual Lab.',
    preparation: 'Kenali dasar bias transistor dan penggunaan osiloskop sebelum memulai.',
    scaled: 'Latihan memakai catu virtual ±5 V, sinus uji rendah, dan beban resistor 220 Ω. B3 dan B4 mewakili pergeseran bias yang bisa diatur. Model transistor menunjukkan perilaku listrik tanpa simulasi suhu.',
    result: 'Simpan rakitan. Catat Vpp keluaran, arus diam, dan bacaan satu gangguan sebelum dan sesudah perbaikan.',
    modules: [
      {
        title: 'Kenali push-pull NPN dan PNP',
        goal: 'Ikuti arus dari cabang NPN pada setengah gelombang positif dan ke cabang PNP pada setengah gelombang negatif.',
        steps: [
          'Buka contoh kelas B. Pilih FG1 dan ubah frekuensi ke 2,5 Hz. Terapkan, lalu pilih Ulang dari waktu 0 dan tekan Langkah satu kali.',
          'Pada waktu 0,10 s, ukur Tegangan DC di R3 dan R4. Untuk R3, merah di kiri dan COM di kanan. Untuk R4, merah di kanan dan COM di kiri.',
          'Tekan Langkah dua kali lagi sampai 0,30 s. Ukur keduanya lagi. Bagi tegangan resistor yang aktif dengan 10 Ω untuk mendapat arus cabang.'
        ],
        target: 'Pada 0,10 s R3 membaca sekitar 55,9 mV dan R4 mendekati nol. Pada 0,30 s R4 membaca sekitar 55,9 mV dan R3 mendekati nol. Arus cabang aktif sekitar 5,59 mA.',
        check: 'Kamu bisa menunjukkan cabang yang aktif pada masing-masing puncak.'
      },
      {
        title: 'Temukan distorsi crossover kelas B',
        goal: 'Lihat bagian gelombang yang mendatar ketika kedua transistor berada di sekitar batas mulai menghantar.',
        steps: [
          'Buka kembali contoh kelas B dari tautan modul. Pastikan FG1 pada 4 Vpp dan 10 Hz, T1 pada Sinyal uji, dan S1 tertutup.',
          'Jalankan. Osiloskop CH1 membaca masukan dan CH2 membaca beban R5. Untuk melihat titik nol, pilih 0,5 V pada pengaturan Volt/div untuk kedua kanal.',
          'Bandingkan gelombang di sekitar titik nol dan catat Vpp CH2.'
        ],
        target: 'CH1 sekitar 4 Vpp dan CH2 sekitar 2,46 Vpp. Di sekitar nol, jejak CH1 bergerak sementara CH2 sempat mendatar.',
        check: 'Kamu bisa menemukan lekukan di sekitar nol pada CH2.'
      },
      {
        title: 'Setel bias kelas AB dan ukur arus diam',
        goal: 'Ukur arus diam saat input 0 V, lalu amati keluaran dengan sinus yang sama.',
        steps: [
          'Buka contoh kelas AB. Atur B3 dan B4 ke 0,35 V, pilih T1 → Input 0 V, lalu Jalankan. Multimeter dengan kedua probe di R3 menunjukkan tegangan yang mendekati nol.',
          'Atur B3 dan B4 masing-masing ke 0,74 V. Ukur DC di R3. Bagi bacaan dalam volt dengan 10 Ω. Ulangi di R4 dengan merah di kanan dan COM di kiri.',
          'Pilih T1 → Sinyal uji. Bandingkan CH2 dengan kelas B pada beban dan masukan yang sama.'
        ],
        target: 'Pada bias 0,74 V per sisi, R3 dan R4 masing-masing membaca sekitar 31,6 mV saat diam, setara 3,16 mA. Dengan sinus, keluaran sekitar 3,86 Vpp dan lekukan di sekitar nol mengecil.',
        check: 'Kamu bisa mengukur arus diam dan menjelaskan kaitannya dengan perubahan bentuk gelombang.'
      },
      {
        title: 'Bedakan crossover dan clipping',
        goal: 'Kenali distorsi dekat nol dan pembatasan di puncak gelombang.',
        steps: [
          'Jalankan kelas AB pada bias 0,74 V per sisi dan FG1 4 Vpp. Catat Vmin dan Vmax CH2.',
          'Naikkan FG1 ke 12 Vpp. Amati puncak atas dan bawah CH2. Setelan 2 V/div bisa menampilkan kedua puncak.',
          'Kembalikan FG1 ke 4 Vpp dan pastikan gelombang pulih.'
        ],
        target: 'Keluaran normal sekitar ±1,93 V. Saat input 12 Vpp, puncak mendatar mendekati ±4,58 V. Setelah input dipulihkan, keluaran kembali sekitar 3,86 Vpp.',
        check: 'Kamu bisa menunjuk apakah bagian yang berubah berada di dekat nol atau di kedua puncak.'
      },
      {
        title: 'Diagnosis gangguan tingkat keluaran',
        goal: 'Bedakan bias kurang, bias berlebih, dan jalur emitor PNP putus.',
        steps: [
          'Catat kondisi sehat pada bias 0,74 V. Ubah B3 dan B4 ke 0,35 V saat T1 pada Sinyal uji, lalu amati lekukan. Pulihkan kedua sumber ke 0,74 V.',
          'Alihkan T1 ke Input 0 V. Atur kedua sumber bias ke 0,95 V dan ukur DC pada R3. Pulihkan ke 0,74 V dan ukur ulang.',
          'Pilih kembali Sinyal uji dan buka S1. Amati Vmin dan Vmax CH2. Tutup S1, lalu pastikan kedua setengah gelombang pulih.'
        ],
        target: 'Pada bias kurang, CH2 sekitar 3,12 Vpp dengan lekukan. Pada bias berlebih, R3 membaca sekitar 197 mV saat diam, setara 19,7 mA. Saat S1 terbuka, puncak negatif mendekati nol dan puncak positif masih sekitar 1,93 V.',
        check: 'Kamu bisa memakai bentuk gelombang dan arus diam untuk membuktikan ketiga diagnosis, serta mengukur keluaran yang pulih.'
      },
      {
        title: 'Rakit tingkat keluaran AB mono',
        goal: 'Tempatkan pasangan transistor, rangkaian bias, dan beban dari skema.',
        example: 'Lihat contoh yang sudah dirakit',
        steps: [
          'Lihat contoh lengkap, lalu buka lab dengan sumber uji dari bagian rakitan di bawah.',
          'Rakit dari tabel sambungan. Mulai pengukuran saat T1 pada Input 0 V dan S1 tertutup. Ukur tegangan R3 dan periksa tegangan DC pada R5.',
          'Alihkan T1 ke Sinyal uji. Ukur CH2, buka dan tutup S1 untuk menguji pemulihan, lalu simpan.'
        ],
        target: 'Saat input 0 V, keluaran DC mendekati 0 V dan arus diam sekitar 3,16 mA. Dengan sinus 4 Vpp pada 10 Hz, keluaran sekitar 3,86 Vpp pada beban 220 Ω.',
        check: 'Rakitan tersimpan dan menghasilkan kedua sisi gelombang saat S1 tertutup.'
      }
    ],
    assembly: {
      title: 'Rakit dari skema', button: 'Buka lab dengan sumber uji', diagramLink: 'Perbesar skema',
      lead: 'B1, B2, FG1, G1, dan T1 sudah tersedia. B1 dan B2 membentuk catu ±5 V terhadap G1. T1 memilih sinus atau input 0 V.',
      diagram: 'Skema tingkat keluaran kelas AB dengan Q1 NPN, Q2 PNP, B3/B4 sebagai bias, dan R5 sebagai beban.',
      partsHeading: 'Komponen dan nilai', partColumns: ['Komponen', 'Setelan'],
      placement: 'Tambahkan komponen sesuai tabel. Putar B3, R4, dan S1 dua kali. Putar R5 sekali. Atur B3 dan B4 ke 0,74 V dan biarkan S1 tertutup.',
      wiringHeading: 'Sambungan terminal', wireColumns: ['Dari', 'Ke'],
      branching: 'Pilih Kabel, lalu sentuh terminal awal dan terminal tujuan. Jika satu baris punya beberapa tujuan, ulangi dari terminal awal. B, C, dan E adalah basis, kolektor, dan emitor transistor.',
      probe: 'CH1 dan referensi sudah terpasang. Pasang CH2 di R5 atas. Untuk arus diam pada R3, pasang multimeter pada Tegangan DC, merah di R3 kiri dan COM di R3 kanan.',
      run: 'Pilih T1 → Input 0 V dan Jalankan untuk mengukur arus diam. Lalu pilih Sinyal uji dan catat keluaran. Simpan melalui File → Simpan. Di ponsel, pilih Lainnya → Simpan.',
      ...assemblyTables('id', { left: 'kiri', right: 'kanan', top: 'atas', bottom: 'bawah', closed: 'Sakelar tertutup' })
    }
  },
  en: {
    title: 'Class AB Amplifier',
    intro: 'Continue Amplifier Repair by comparing class B and AB push-pull stages, measuring idle current and distortion, and building a mono class AB output stage in the Virtual Lab.',
    preparation: 'Start with the transistor bias and oscilloscope exercises if you need a refresher.',
    scaled: 'The exercise uses virtual ±5 V supplies, a low-frequency sine wave, and a 220 Ω resistive load. B3 and B4 represent adjustable bias offsets. The transistor model simulates electrical behavior without temperature effects.',
    result: 'Save your build. Record output Vpp, idle current, and the readings for one fault before and after repair.',
    modules: [
      {
        title: 'Identify the NPN and PNP push-pull paths',
        goal: 'Trace current through the NPN on the positive half-cycle and through the PNP on the negative half-cycle.',
        steps: [
          'Open the class B example. Change FG1 to 2.5 Hz, select Apply, then Reset to time 0 and Step once.',
          'At 0.10 s, measure DC voltage across R3 and R4. For R3, place red at the left and COM at the right. For R4, place red at the right and COM at the left.',
          'Step twice more to 0.30 s. Measure both resistors again. Divide the active resistor voltage by 10 Ω for branch current.'
        ],
        target: 'At 0.10 s R3 reads around 55.9 mV and R4 is near zero. At 0.30 s R4 reads around 55.9 mV and R3 is near zero. The active branch carries about 5.59 mA.',
        check: 'You can identify which branch is active at each peak.'
      },
      {
        title: 'Find class B crossover distortion',
        goal: 'Find the flat region where both transistor junctions are near their conduction threshold.',
        steps: [
          'Reopen class B using the lesson link. Confirm 4 Vpp and 10 Hz on FG1, Test signal on T1, and S1 closed.',
          'Select Start. CH1 reads the input and CH2 reads load R5. Set both channels to 0.5 V per division to inspect the zero crossing.',
          'Compare the traces near zero and record CH2 Vpp.'
        ],
        target: 'CH1 is about 4 Vpp and CH2 about 2.46 Vpp. CH1 continues moving through zero while CH2 briefly goes flat.',
        check: 'You can locate the notch near zero on CH2.'
      },
      {
        title: 'Set class AB bias and measure idle current',
        goal: 'Measure idle current at a 0 V input, then observe the output with the same sine wave.',
        steps: [
          'Open class AB. Set B3 and B4 to 0.35 V each, select T1 → 0 V input, and Start. The DC voltage across R3 is near zero.',
          'Set B3 and B4 to 0.74 V each. Measure DC across R3 and divide its voltage in volts by 10 Ω. Repeat on R4 with red at the right and COM at the left.',
          'Select T1 → Test signal. Compare CH2 with class B under the same input and load.'
        ],
        target: 'At 0.74 V bias per side, R3 and R4 each read about 31.6 mV at idle, or 3.16 mA. With the sine wave, output is about 3.86 Vpp and the notch near zero shrinks.',
        check: 'You can measure the idle current and explain how it relates to the change in waveform.'
      },
      {
        title: 'Distinguish crossover distortion from clipping',
        goal: 'Find distortion near zero and clipping at the waveform peaks.',
        steps: [
          'Run class AB at 0.74 V bias per side and 4 Vpp on FG1. Record CH2 Vmin and Vmax.',
          'Raise FG1 to 12 Vpp and inspect the top and bottom of CH2. At 2 V per division, both limits are visible.',
          'Return FG1 to 4 Vpp and verify that the waveform recovers.'
        ],
        target: 'The healthy output peaks are about ±1.93 V. At 12 Vpp input the peaks flatten near ±4.58 V. The output returns to about 3.86 Vpp at the original input.',
        check: 'You can point out whether distortion is near zero or at the peaks.'
      },
      {
        title: 'Diagnose output-stage faults',
        goal: 'Distinguish low bias, excessive bias, and an open PNP emitter path.',
        steps: [
          'Record the healthy circuit at 0.74 V bias. Set B3 and B4 to 0.35 V while T1 is on Test signal and watch the notch. Restore both to 0.74 V.',
          'Set T1 to 0 V input. Raise both bias sources to 0.95 V and measure DC across R3. Restore 0.74 V and measure again.',
          'Select Test signal again and open S1. Inspect CH2 Vmin and Vmax. Close S1 and verify that both halves of the waveform return.'
        ],
        target: 'Low bias gives about 3.12 Vpp with a notch. Excessive bias gives about 197 mV across R3 at idle, or 19.7 mA. With S1 open, the negative peak approaches zero and the positive peak remains near 1.93 V.',
        check: 'You can use the waveform and idle current to identify all three faults and demonstrate recovery.'
      },
      {
        title: 'Build a mono class AB output stage',
        goal: 'Wire the transistor pair, bias circuit, and load from the schematic.',
        example: 'See the completed stage',
        steps: [
          'Inspect the completed example, then open the workbench with the test sources below.',
          'Follow the wiring table. Begin with T1 at 0 V input and S1 closed. Measure the voltage across R3 and the DC voltage at R5.',
          'Switch T1 to Test signal, measure CH2, and open and close S1 to verify recovery. Save the build.'
        ],
        target: 'At 0 V input, the DC output is near 0 V and idle current is about 3.16 mA. With a 4 Vpp, 10 Hz sine input, the 220 Ω load gets about 3.86 Vpp.',
        check: 'The saved build produces both halves of the waveform with S1 closed.'
      }
    ],
    assembly: {
      title: 'Build from the schematic', button: 'Open the lab with test sources', diagramLink: 'Enlarge the schematic',
      lead: 'B1, B2, FG1, G1, and T1 are prewired. B1 and B2 provide ±5 V relative to G1. T1 selects the sine wave or a 0 V input.',
      diagram: 'Class AB output stage with NPN Q1, PNP Q2, bias sources B3/B4, and load resistor R5.',
      partsHeading: 'Parts and values', partColumns: ['Part', 'Setting'],
      placement: 'Add the parts in table order. Rotate B3, R4, and S1 twice. Rotate R5 once. Set B3 and B4 to 0.74 V and leave S1 closed.',
      wiringHeading: 'Terminal connections', wireColumns: ['From', 'To'],
      branching: 'Choose Wire, then tap the start and destination terminals. For more than one destination, repeat from the same start. B, C, and E are the transistor base, collector, and emitter.',
      probe: 'CH1 and the reference are prewired. Attach CH2 to the top of R5. For idle current, set the meter to DC voltage and connect red to the left of R3 and COM to its right.',
      run: 'Select T1 → 0 V input and Start to measure idle current. Then select Test signal and record the output. Use File → Save. On a phone, choose More → Save.',
      ...assemblyTables('en', { left: 'left', right: 'right', top: 'top', bottom: 'bottom', closed: 'Closed switch' })
    }
  }
};
