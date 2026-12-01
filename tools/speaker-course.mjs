export const speakerModuleIds = ['kabel', 'volume', 'penguat', 'crossover', 'troubleshooting', 'assembly'];
export const speakerModuleExamples = ['speaker-continuity', 'speaker-volume', 'opamp-non-inverting', 'speaker-crossover', 'speaker-mono', 'speaker-mono'];

export const speakerAssemblyParts = [
  ['R1', 'resistor', 1000], ['R2', 'resistor', 1000, 90],
  ['U1', 'opamp'], ['R3', 'resistor', 10000, 90], ['R4', 'resistor', 10000],
  ['S2', 'switch'], ['R5', 'resistor', 8, 90], ['R6', 'resistor', 100000, 90]
];

export const speakerAssemblyWires = [
  ['FG1:p', 'R1:a'], ['R1:b', 'R2:a', 'U1:plus'], ['R2:b', 'G1:g'],
  ['R3:a', 'U1:minus', 'R4:a'], ['R3:b', 'G1:g'], ['R4:b', 'U1:out'],
  ['U1:out', 'S2:a'], ['S2:b', 'R5:a'], ['R5:b', 'G1:g'],
  ['S1:b', 'U1:high', 'R6:a'], ['R6:b', 'G1:g'], ['B2:n', 'U1:low']
];

const terminalLabels = { p: '+', n: '−', plus: '+ (input)', minus: '− (input)', out: 'OUT', high: 'V+', low: 'V−' };

function assemblyTables({ left, right, top, bottom, switchSetting }) {
  const vertical = new Set(speakerAssemblyParts.filter(([, , , rotation]) => rotation === 90).map(([id]) => id));
  const label = endpoint => {
    const [id, pin] = endpoint.split(':');
    if (pin === 'g') return id;
    if (pin === 'a') return id + ' ' + (vertical.has(id) ? top : left);
    if (pin === 'b') return id + ' ' + (vertical.has(id) ? bottom : right);
    return id + ' ' + terminalLabels[pin];
  };
  return {
    parts: speakerAssemblyParts.map(([id, type, ohms]) => [id, type === 'resistor'
      ? (ohms < 1000 ? ohms + ' Ω' : ohms / 1000 + ' kΩ') : type === 'opamp' ? 'Op-amp' : switchSetting]),
    wiring: speakerAssemblyWires.map(([source, ...targets]) => [label(source), targets.map(label).join(', ')])
  };
}

export const speakerCourse = {
  id: {
    title: 'Montir Speaker',
    intro: 'Periksa kabel dan beban speaker, telusuri sinyal, dan diagnosis gangguan dengan alat ukur virtual. Akhiri dengan merakit speaker aktif mono satu driver dari skema.',
    preparation: 'Mulai dari panduan pemula jika baru memasang probe atau menarik kabel di Virtual Lab.',
    scaled: 'Resistor 8 Ω mewakili beban speaker. Pada driver asli, impedansi nominal dan resistansi DC adalah dua besaran berbeda. Frekuensi uji sengaja direndahkan agar bentuk gelombang mudah diperiksa. Hasil latihan dibaca di alat ukur virtual.',
    result: 'Simpan rangkaian speaker mono. Catat Vpp pada dua setelan volume serta tiga bacaan dari satu kasus: kondisi sehat, saat gangguan, dan setelah perbaikan.',
    modules: [
      {
        title: 'Periksa kabel dan beban speaker',
        goal: 'Bedakan speaker pasif, yang menerima keluaran penguat, dan speaker aktif, yang memiliki penguat sendiri. Mulai dari pengukuran kabel dan beban.',
        steps: [
          'Buka simulasi dan pilih Multimeter. Rangkaian S1 dan R1 sudah terlepas dari catu. S1 mewakili sambungan kabel dan R1 mewakili beban speaker.',
          'Pilih Kontinuitas. Probe sudah terpasang di kedua terminal S1. Pilih S1, ubah posisi sakelar ke terbuka, lalu tutup lagi sambil membandingkan bacaan.',
          'Pilih Resistansi dan pindahkan probe merah serta COM ke kedua terminal R1.'
        ],
        target: 'S1 tertutup sekitar 0 Ω. S1 terbuka menunjukkan OL. Resistansi R1 sekitar 8 Ω pada model ini.',
        check: 'Kamu bisa menunjukkan titik ukur kabel dan beban, serta menjelaskan arti OL.'
      },
      {
        title: 'Ikuti sinyal dari input ke volume',
        goal: 'Lihat bagaimana pembagi tegangan mengubah besar sinyal yang masuk ke penguat.',
        steps: [
          'Pilih Jalankan dan buka Osiloskop. CH1 mengukur langsung dari FG1 dan CH2 mengukur di pertemuan R1 dan R2.',
          'Baca Vpp dan Frekuensi. Vpp adalah selisih puncak tertinggi dan terendah gelombang.',
          'Pilih R2. Di Properti atur menjadi 3 kΩ, pilih Terapkan dan ukur lagi. Kembalikan R2 ke 1 kΩ.'
        ],
        target: 'CH1 tetap 2 Vpp. CH2 naik dari 1 Vpp menjadi 1,5 Vpp saat R2 dinaikkan. Kedua kanal tetap sekitar 10 Hz.',
        check: 'Kamu bisa menunjukkan titik keluaran volume dan melihat perubahan amplitudo pada CH2.'
      },
      {
        title: 'Periksa catu dan penguat',
        goal: 'Ukur catu DC, hitung penguatan, dan kenali puncak gelombang yang terpotong (clipping).',
        steps: [
          'Buka contoh penguat non-inverting. Pilih Jalankan. Dengan Multimeter pada Tegangan DC, pasang merah ke U2 V+ dan COM ke U2 V− untuk mengukur catu.',
          'Buka Osiloskop. Bagi Vpp CH2 di keluaran dengan Vpp CH1 di masukan untuk mendapatkan penguatan.',
          'Ubah amplitudo FG1 dari 1 Vpp ke 6 Vpp. Lihat puncak CH2 mendatar di batas catu. Kembalikan FG1 ke 1 Vpp dan ukur lagi.'
        ],
        target: 'Catu sekitar 12 V. Pada setelan awal, CH1 sekitar 1 Vpp dan CH2 sekitar 3 Vpp. Saat clipping, keluaran mendekati batas 0 dan 12 V.',
        check: 'Kamu bisa mengukur penguatan sekitar tiga kali dan memulihkan bentuk sinus.'
      },
      {
        title: 'Uji crossover woofer dan tweeter',
        goal: 'Bandingkan dua jalur. Induktor L1 meneruskan frekuensi rendah ke woofer. Kapasitor C1 meneruskan frekuensi tinggi ke tweeter.',
        steps: [
          'Pilih Jalankan. Tunggu waktu simulasi sekitar 3 s pada frekuensi awal 1 Hz. Catat Vpp CH1 pada R1 (woofer) dan CH2 pada R2 (tweeter).',
          'Pilih FG1 dan atur frekuensi ke 20 Hz, lalu pilih Terapkan. Di Pengaturan osiloskop, pilih 20 ms pada Time/div. Pilih Ulang dari 0 V dan Jalankan. Tunggu sekitar 3 s dan bandingkan kedua kanal lagi.',
          'Pada 20 Hz, buka S1 untuk memutus jalur tweeter. Amati kedua kanal, lalu tutup S1 dan pastikan sinyal CH2 kembali.'
        ],
        target: 'Pada 1 Hz, woofer sekitar 1,96 Vpp dan tweeter 0,39 Vpp. Pada 20 Hz, woofer sekitar 0,49 Vpp dan tweeter 1,94 Vpp. Saat S1 terbuka, CH2 datar dan CH1 tetap bergerak.',
        check: 'Kamu bisa memilih cabang yang dominan pada tiap frekuensi dan menunjukkan gangguan yang hanya memengaruhi tweeter.'
      },
      {
        title: 'Diagnosis speaker bermasalah',
        goal: 'Lacak tiga gejala dengan memeriksa catu, keluaran volume, keluaran U1, dan tegangan pada beban R5.',
        steps: [
          'Jalankan rangkaian mono dengan S1 dan S2 tertutup. Catat Vpp pada CH1 dan CH2 serta tegangan DC U1 V+ terhadap G1. Probe multimeter sudah disiapkan untuk mengukur catu positif.',
          'Catu putus. Buka S1. Ukur kembali tegangan V+ dan lihat CH1 serta CH2. Tutup S1 dan pastikan catu serta keluaran pulih.',
          'Kabel driver putus. Buka S2 dan cek catu tetap normal. CH2 pada R5 mendatar. Pindahkan probe CH2 ke U1 OUT untuk membuktikan penguat masih mengeluarkan sinyal.',
          'Clipping. Biarkan S2 terbuka untuk mengisolasi penguat dari beban. Di pengaturan Osiloskop, atur CH1 dan CH2 ke 1 V/div. Naikkan FG1 ke 6 Vpp dan perhatikan bagian datar pada CH2. Turunkan FG1 ke 0,4 Vpp hingga sinus pulih.',
          'Tutup S2. Kembalikan CH2 ke terminal atas R5 dan skala kedua kanal ke 0,1 V/div. Bandingkan dengan bacaan awal.'
        ],
        target: 'Sehat: catu positif 2 V, CH1 sekitar 0,20 Vpp dan CH2 sekitar 0,40 Vpp. Jika S1 terbuka, catu positif turun ke 0 V. Jika S2 terbuka, U1 OUT masih sekitar 0,40 Vpp tetapi R5 datar. Saat clipping, keluaran U1 terbatas sekitar −2 V dan +2 V.',
        check: 'Untuk setiap gejala, kamu bisa menunjuk bagian yang bermasalah dan mencatat perubahan bacaan setelah perbaikan.'
      },
      {
        title: 'Rakit speaker aktif mono sendiri',
        goal: 'Rakit pengatur volume, penguat, dan satu beban dari skema. Ulangi pengukuran pada rangkaian buatanmu.',
        example: 'Lihat contoh yang sudah dirakit',
        steps: [
          'Buka contoh yang sudah dirakit untuk melihat posisi komponen, jalur catu, dan titik ukur.',
          'Buka lab dengan sumber uji di bawah ini. Gunakan skema, daftar komponen, dan tabel sambungan untuk merakit rangkaian.',
          'Setelah bacaan normal muncul, ubah R2 dari 1 kΩ ke 3 kΩ. Ukur lagi, kembalikan ke 1 kΩ, lalu buktikan bahwa menutup S2 memulihkan sinyal setelah jalurnya dibuka.'
        ],
        target: 'Pada R2 = 1 kΩ, CH1 sekitar 0,20 Vpp dan CH2 sekitar 0,40 Vpp pada 10 Hz. Pada R2 = 3 kΩ, CH1 sekitar 0,30 Vpp dan CH2 sekitar 0,60 Vpp.',
        check: 'Rakitan tersimpan dan bekerja pada kedua setelan volume. Kamu bisa menunjukkan jalur sinyal dari FG1 hingga R5 dan membuktikan satu perbaikan.'
      }
    ],
    assembly: {
      title: 'Rakit dari skema', button: 'Buka lab dengan sumber uji', diagramLink: 'Perbesar skema',
      lead: 'FG1, G1, B1, B2, dan sakelar catu S1 sudah tersedia. Kedua sumber DC menghasilkan +2 V dan −2 V terhadap G1. S1 mulai dalam posisi tertutup.',
      diagram: 'Skema speaker mono dengan sumber uji, pembagi volume R1–R2, penguat U1, sakelar keluaran S2, dan beban 8 Ω R5.',
      partsHeading: 'Komponen dan nilai', partColumns: ['Komponen', 'Setelan'],
      placement: 'Tambahkan komponen sesuai urutan tabel agar nomor komponennya cocok. Putar sekali R2, R3, R5, dan R6 sehingga terminalnya berada di atas dan bawah. Biarkan R1, R4, U1, dan S2 pada orientasi awal.',
      wiringHeading: 'Sambungan terminal', wireColumns: ['Dari', 'Ke'],
      branching: 'Pilih Kabel, lalu sentuh terminal awal dan terminal tujuan. Jika satu baris punya beberapa tujuan, ulangi dari terminal awal untuk setiap sambungan. Pada B2, terminal minus ada di kanan. Pada U1, V+ dan V− adalah pin catu, sedangkan + dan − di kiri adalah pin input.',
      probe: 'Referensi osiloskop sudah di G1. Pilih Pasang CH1 lalu sentuh terminal kanan R1. Pilih Pasang CH2 lalu sentuh terminal atas R5. Atur S1 dan S2 tertutup.',
      run: 'Jalankan. Jika gelombang belum muncul, periksa catu U1 (V+ sekitar +2 V dan V− sekitar −2 V terhadap G1), lalu cek sambungan dari S2 ke R5. Jika bacaan sudah cocok, pilih File → Simpan. Di ponsel, pilih Lainnya → Simpan.',
      ...assemblyTables({ left: 'kiri', right: 'kanan', top: 'atas', bottom: 'bawah', switchSetting: 'Sakelar tertutup' })
    }
  },
  en: {
    title: 'Speaker Repair',
    intro: 'Check speaker cables and loads, trace signals, and diagnose faults with virtual instruments. Finish by building a single-driver mono active speaker from a schematic.',
    preparation: 'Start with the beginner’s guide if you are new to placing probes or wiring in the Virtual Lab.',
    scaled: 'An 8 Ω resistor represents the speaker load. A real driver’s nominal impedance and DC resistance are separate measurements. Test frequencies are scaled down so the waveforms are easy to inspect. Read the results on the virtual instruments.',
    result: 'Save your mono speaker circuit. Record Vpp at two volume settings and three readings for one fault: healthy, faulty, and repaired.',
    modules: [
      {
        title: 'Check the cable and speaker load',
        goal: 'Identify a passive speaker, which receives an amplifier output, and an active speaker, which includes its own amplifier. Start by measuring the cable and load.',
        steps: [
          'Open the simulation and select Multimeter. The S1 and R1 circuit is disconnected from power. S1 represents a cable connection and R1 represents the speaker load.',
          'Select Continuity. The probes are already across S1. Select S1, toggle it open, then close it again and compare the readings.',
          'Select Resistance and move the red and COM probes across R1.'
        ],
        target: 'Closed S1 reads around 0 Ω. Open S1 reads OL. R1 measures around 8 Ω in this model.',
        check: 'You can point out the cable and load test points and explain what OL means.'
      },
      {
        title: 'Trace the signal from input to volume control',
        goal: 'See how a voltage divider changes the size of the signal going into an amplifier.',
        steps: [
          'Select Start and open the oscilloscope. CH1 reads FG1 directly and CH2 reads the junction between R1 and R2.',
          'Read Vpp and Frequency. Vpp is the difference between the highest and lowest points of the waveform.',
          'Select R2. Set it to 3 kΩ in Properties, select Apply, and measure again. Return R2 to 1 kΩ.'
        ],
        target: 'CH1 stays at 2 Vpp. CH2 rises from 1 Vpp to 1.5 Vpp when R2 increases. Both channels stay at about 10 Hz.',
        check: 'You can locate the volume output and observe its amplitude change on CH2.'
      },
      {
        title: 'Check the supply and amplifier',
        goal: 'Measure the DC supply, calculate gain, and identify flat peaks caused by clipping.',
        steps: [
          'Open the non-inverting amplifier example and select Start. In the multimeter’s DC voltage mode, connect red to U2 V+ and COM to U2 V−.',
          'Open the oscilloscope. Divide output Vpp on CH2 by input Vpp on CH1 to calculate the gain.',
          'Change FG1 from 1 Vpp to 6 Vpp. Look for flat peaks at the supply limits on CH2. Return FG1 to 1 Vpp and measure again.'
        ],
        target: 'The supply is about 12 V. At the initial setting, CH1 reads about 1 Vpp and CH2 reads about 3 Vpp. When clipped, the output approaches the 0 V and 12 V limits.',
        check: 'You can measure a gain of about three and restore the sine wave.'
      },
      {
        title: 'Test the woofer and tweeter crossover',
        goal: 'Compare two branches. Inductor L1 passes low frequencies to the woofer. Capacitor C1 passes high frequencies to the tweeter.',
        steps: [
          'Select Start. Wait for about 3 s of simulation time at the initial 1 Hz. Record the Vpp on CH1 at R1 (woofer) and CH2 at R2 (tweeter).',
          'Select FG1, set the frequency to 20 Hz, and select Apply. In the oscilloscope settings, choose 20 ms for Time/div. Select Reset to 0 V and Start. Wait for about 3 s and compare the channels again.',
          'At 20 Hz, open S1 to break the tweeter branch. Watch both channels, then close S1 and confirm the CH2 signal returns.'
        ],
        target: 'At 1 Hz, the woofer reads about 1.96 Vpp and the tweeter 0.39 Vpp. At 20 Hz, the woofer reads about 0.49 Vpp and the tweeter 1.94 Vpp. With S1 open, CH2 is flat and CH1 still has a signal.',
        check: 'You can identify which branch dominates at each frequency and demonstrate a fault that affects only the tweeter.'
      },
      {
        title: 'Diagnose speaker faults',
        goal: 'Trace three symptoms by checking the supply, volume output, U1 output, and voltage at load R5.',
        steps: [
          'Run the mono circuit with S1 and S2 closed. Record Vpp on CH1 and CH2 and the DC voltage from U1 V+ to G1. The multimeter probes are already set to measure the positive supply.',
          'Power fault. Open S1. Measure V+ again and inspect CH1 and CH2. Close S1 and verify the supply and output recover.',
          'Broken driver cable. Open S2 and confirm the supply is still normal. CH2 at R5 goes flat. Move the CH2 probe to U1 OUT to verify the amplifier still produces a signal.',
          'Clipping. Leave S2 open to isolate the amplifier from the load. Set both channels to 1 V/div in the oscilloscope settings. Raise FG1 to 6 Vpp and look for flat peaks on CH2. Lower FG1 to 0.4 Vpp to restore the sine wave.',
          'Close S2. Move CH2 back to the top of R5 and set both channels to 0.1 V/div. Compare with the initial readings.'
        ],
        target: 'Healthy: 2 V positive supply, about 0.20 Vpp on CH1 and 0.40 Vpp on CH2. Opening S1 drops the positive supply to 0 V. Opening S2 leaves about 0.40 Vpp at U1 OUT while R5 is flat. Clipping limits U1’s output to about −2 V and +2 V.',
        check: 'For each symptom, you can locate the faulty block and record how the reading changes after repair.'
      },
      {
        title: 'Build a mono active speaker',
        goal: 'Wire the volume control, amplifier, and a single load from a schematic, then repeat the measurements on your own build.',
        example: 'See the completed circuit',
        steps: [
          'Open the completed example to see the component layout, supply paths, and probe points.',
          'Open the workbench with the test source below. Build the circuit using the schematic, parts list, and wiring table.',
          'When the readings match, change R2 from 1 kΩ to 3 kΩ. Measure again, return to 1 kΩ, then verify that closing S2 restores the signal after opening the driver path.'
        ],
        target: 'At R2 = 1 kΩ, CH1 is about 0.20 Vpp and CH2 about 0.40 Vpp at 10 Hz. At R2 = 3 kΩ, CH1 is about 0.30 Vpp and CH2 about 0.60 Vpp.',
        check: 'Your saved circuit works at both volume settings. You can trace the signal from FG1 to R5 and verify one repair.'
      }
    ],
    assembly: {
      title: 'Build from the schematic', button: 'Open the lab with the test source', diagramLink: 'Enlarge the schematic',
      lead: 'FG1, G1, B1, B2, and supply switch S1 are prewired. The two DC sources provide +2 V and −2 V relative to G1. S1 starts closed.',
      diagram: 'Mono speaker schematic with the test source, R1–R2 volume divider, U1 amplifier, S2 output switch, and 8 Ω load R5.',
      partsHeading: 'Parts and values', partColumns: ['Part', 'Setting'],
      placement: 'Add the parts in table order so their numbers match. Rotate R2, R3, R5, and R6 once so their terminals are at the top and bottom. Leave R1, R4, U1, and S2 in their original orientation.',
      wiringHeading: 'Terminal connections', wireColumns: ['From', 'To'],
      branching: 'Choose Wire, then tap the starting terminal and the destination. When a row lists several destinations, start again at the same terminal for each connection. B2’s negative terminal is on the right. On U1, V+ and V− are the supply pins and the + and − on the left are the inputs.',
      probe: 'The scope reference is already at G1. Choose Attach CH1 and tap the right terminal of R1. Choose Attach CH2 and tap the top terminal of R5. Set S1 and S2 closed.',
      run: 'Select Start. If the waveforms do not appear, check the U1 supplies (about +2 V at V+ and −2 V at V− relative to G1) and the connection from S2 to R5. Once the readings match, use File → Save. On a phone, use More → Save.',
      ...assemblyTables({ left: 'left', right: 'right', top: 'top', bottom: 'bottom', switchSetting: 'Closed switch' })
    }
  }
};
