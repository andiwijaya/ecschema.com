export const amplifierModuleIds = ['fundamentals', 'bias', 'gain', 'buffer', 'troubleshooting', 'assembly'];
export const amplifierModuleExamples = [
  'amplifier-mono', 'amplifier-bias', 'bjt-common-emitter', 'bjt-emitter-follower', 'amplifier-mono', 'amplifier-mono'
];

export const amplifierAssemblyStages = [
  {
    parts: [
      ['R1', 'resistor', 47000, 90], ['R2', 'resistor', 10000, 90],
      ['R3', 'resistor', 4700, 90], ['R4', 'resistor', 1000, 90], ['Q1', 'npn'], ['C1', 'capacitor', 10]
    ],
    wires: [
      ['S1:b', 'R1:a', 'R3:a'], ['R1:b', 'R2:a', 'Q1:b'], ['R2:b', 'G1:g'],
      ['R3:b', 'Q1:c'], ['Q1:e', 'R4:a'], ['R4:b', 'G1:g'], ['S2:b', 'C1:a'], ['C1:b', 'Q1:b']
    ]
  },
  {
    parts: [['Q2', 'npn'], ['R5', 'resistor', 1000, 90], ['C2', 'capacitor', 100], ['R6', 'resistor', 1000, 90]],
    wires: [
      ['Q1:c', 'Q2:b'], ['S1:b', 'Q2:c'], ['Q2:e', 'R5:a', 'C2:a'],
      ['R5:b', 'G1:g'], ['C2:b', 'R6:a'], ['R6:b', 'G1:g']
    ]
  }
];

function assemblyTables(lang, { top, bottom, left, right, headings, checks }) {
  const parts = amplifierAssemblyStages.flatMap(stage => stage.parts);
  const vertical = new Set(parts.filter(([, , , rotation]) => rotation === 90).map(([id]) => id));
  const kiloohms = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 });
  const terminal = endpoint => {
    const [id, pin] = endpoint.split(':');
    if (pin === 'g') return id;
    if (id.startsWith('Q')) return id + ' ' + pin.toUpperCase();
    const side = pin === 'a' ? (vertical.has(id) ? top : left) : (vertical.has(id) ? bottom : right);
    return id + ' ' + side;
  };
  return {
    parts: parts.map(([id, type, value]) => [
      id, type === 'resistor' ? kiloohms.format(value / 1000) + ' kΩ' : type === 'capacitor' ? value + ' µF' : 'NPN'
    ]),
    wiringStages: amplifierAssemblyStages.map(({ wires }, i) => ({
      title: headings[i], check: checks[i], rows: wires.map(([from, ...to]) => [terminal(from), to.map(terminal).join(', ')])
    }))
  };
}

export const amplifierCourse = {
  id: {
    title: 'Montir Amplifier',
    intro: 'Ukur catu dan bias, telusuri sinyal melewati dua tahap penguat, lalu diagnosis gangguan di Virtual Lab. Akhiri dengan merakit amplifier mono dua transistor dari skema.',
    preparation: 'Jika baru memakai Virtual Lab, mulai dari panduan pemula untuk memasang probe dan menarik kabel.',
    scaled: 'Generator memakai frekuensi uji rendah agar gelombang mudah diamati. Beban akhir adalah resistor uji 1 kΩ. Semua hasil latihan dibaca di alat ukur virtual.',
    result: 'Simpan amplifier mono. Catat hasil ukur tahap Q1, hasil akhir pada beban R6, dan tiga bacaan dari satu kasus: sehat, saat gangguan, dan setelah perbaikan.',
    modules: [
      {
        title: 'Kenali blok amplifier dan alat ukurnya',
        goal: 'Temukan catu, ground, masukan, tahap penguatan tegangan, buffer, dan beban.',
        steps: [
          'Buka contoh amplifier mono. Ikuti FG1 melalui S2 dan C1 ke basis Q1. Ikuti kolektor Q1 ke basis Q2, lalu emitor Q2 melalui C2 ke beban R6. Temukan B1, S1, dan ground G1.',
          'Pilih Jalankan. Buka Multimeter pada mode Tegangan DC. Probe merah sudah mengukur sisi kanan S1 dan COM di G1. Catat catu pada rangkaian.',
          'Buka Osiloskop. CH1 mengukur FG1 dan CH2 mengukur R6. Gunakan Vpp untuk membaca selisih antara puncak tertinggi dan terendah gelombang.'
        ],
        target: 'Catu 9 V DC. Masukan CH1 sekitar 0,20 Vpp dan keluaran CH2 sekitar 0,82 Vpp, keduanya sekitar 10 Hz.',
        check: 'Kamu bisa menunjuk jalur catu dan jalur sinyal, serta memilih alat ukur dan titik ground untuk masing-masing pengukuran.'
      },
      {
        title: 'Ukur catu dan bias transistor',
        goal: 'Periksa tegangan DC di basis, emitor, dan kolektor saat penguat tidak menerima sinyal uji.',
        steps: [
          'Buka rangkaian bias. S1 tertutup dan contoh ini sudah disiapkan tanpa generator. Pilih Multimeter dan mode Tegangan DC. Pertahankan COM pada G1.',
          'Pindahkan probe merah ke Q1 B, E, dan C secara bergantian. Catat hasilnya saat R2 bernilai 10 kΩ.',
          'Pilih R2 dan atur menjadi 2,2 kΩ. Pilih Terapkan lalu ulangi pengukuran. Kembalikan R2 ke 10 kΩ dan pastikan bacaan normal pulih.'
        ],
        target: 'Pada kondisi normal, B sekitar 1,51 V, E sekitar 0,81 V, dan C sekitar 5,22 V. Pada R2 = 2,2 kΩ, B turun ke sekitar 0,40 V, E mendekati 0 V, dan C naik mendekati 9 V.',
        check: 'Kamu bisa menunjukkan bahwa perubahan bias mengubah tegangan transistor meski catu tetap 9 V.'
      },
      {
        title: 'Ukur penguatan dan kenali clipping',
        goal: 'Ukur penguatan common-emitter dan lihat bagaimana puncak gelombang terpotong saat sinyal terlalu besar.',
        steps: [
          'Buka contoh common-emitter dan pilih Jalankan. Baca Vpp pada CH2 di basis dan CH1 di kolektor. Bandingkan posisi puncak kedua gelombang.',
          'Bagi Vpp CH1 dengan Vpp CH2 untuk memperoleh besar penguatan. Di Pengaturan osiloskop, pilih 5 V pada CH1 Volt/div agar batas atas terlihat.',
          'Pilih FG1. Naikkan amplitudo dari 0,2 Vpp ke 2 Vpp dan lihat bagian atas CH1 mendatar mendekati catu. Kembalikan FG1 ke 0,2 Vpp dan ukur lagi.'
        ],
        target: 'CH2 sekitar 0,196 Vpp dan CH1 sekitar 0,91 Vpp. Keluaran terbalik dan penguatan sekitar 4,65 kali. Saat clipping, puncak atas mendekati 9 V.',
        check: 'Kamu bisa menghitung penguatan, mengenali puncak terpotong, dan mengembalikan bentuk sinus.'
      },
      {
        title: 'Uji buffer dan pengaruh beban',
        goal: 'Bandingkan tegangan pada beban 330 Ω saat terhubung langsung dan saat digerakkan oleh emitter follower.',
        steps: [
          'Buka contoh emitter follower, pilih Jalankan, lalu pilih Lewat buffer. Catat Vpp CH1 pada generator dan CH2 pada beban.',
          'Pilih Langsung. Ukur kembali CH2 ketika beban terhubung langsung ke sumber lewat resistor 1 kΩ.',
          'Pilih Lewat buffer lagi dan pastikan tegangan pada beban kembali naik.'
        ],
        target: 'Masukan tetap 1 Vpp. Beban membaca sekitar 0,25 Vpp pada jalur langsung dan 0,97 Vpp lewat buffer.',
        check: 'Kamu bisa menunjukkan pengaruh beban langsung dan perubahan bacaan saat buffer dipasang kembali.'
      },
      {
        title: 'Diagnosis gangguan amplifier',
        goal: 'Bedakan gangguan catu, jalur masukan, bias, dan beban pada rangkaian amplifier yang sama.',
        steps: [
          'Jalankan contoh amplifier mono hingga stabil. Catat catu 9 V, CH1 sekitar 0,20 Vpp, dan CH2 sekitar 0,82 Vpp. Pulihkan setiap setelan sebelum mencoba kasus berikutnya.',
          'Catu putus. Buka S1. Ukur DC di sisi kanan S1 dan amati CH2. Jika masih ada sisa ayunan, tunggu beberapa detik atau pilih Ulang dari 0 V, lalu Jalankan. Tutup S1 dan cek keluaran pulih.',
          'Jalur masukan putus. Buka S2. CH1 pada FG1 masih bergerak, sedangkan CH2 pada R6 mendatar. Untuk mengecek sesudah sakelar, pindahkan CH2 ke Q1 B dan pilih 1 V pada CH2 Volt/div. Tutup S2, kembalikan CH2 ke R6 atas dan skalanya ke 0,2 V.',
          'Bias meleset. Pertahankan COM di G1 dan pindahkan probe merah ke Q1 C. Catat tegangan kolektor sehat yang berayun di sekitar 5 V. Ubah R2 dari 10 kΩ ke 2,2 kΩ. Ukur lagi dan lihat CH2 mendatar setelah transien reda. Kembalikan R2 ke 10 kΩ.',
          'Beban terlalu berat. Kembalikan probe merah ke sisi kanan S1. Ubah R6 dari 1 kΩ ke 47 Ω dan bandingkan amplitudo CH2. Cek bahwa catu dan sinyal FG1 masih ada. Kembalikan R6 ke 1 kΩ dan pastikan CH2 pulih.'
        ],
        target: 'Saat S1 terbuka, catu setelah sakelar mendekati 0 V. Saat S2 terbuka, masukan FG1 masih 0,20 Vpp, tetapi beban datar. Dengan R2 = 2,2 kΩ, kolektor Q1 sekitar 8,63 V. Dengan R6 = 47 Ω, keluaran sekitar 0,22 Vpp. Setelah tiap perbaikan, CH2 kembali sekitar 0,82 Vpp.',
        check: 'Kamu bisa menyebutkan bukti ukur untuk membedakan keempat kasus. Saat keluaran mendatar, bentuk gelombang tetap bisa diperiksa meski kolom Vpp menampilkan tanda pisah.'
      },
      {
        title: 'Rakit amplifier mono dua transistor',
        goal: 'Rakit dan uji tahap Q1 lebih dulu, lalu tambahkan buffer Q2 dan beban.',
        example: 'Lihat contoh yang sudah dirakit',
        steps: [
          'Buka contoh lengkap untuk mengenali posisi Q1, Q2, C1, dan C2.',
          'Buka lab dengan sumber uji di bawah. Selesaikan sambungan tahap Q1 dan ukur dulu keluaran di kolektor sebelum memasang Q2.',
          'Setelah tahap Q1 sesuai, tambahkan Q2, C2, dan beban. Ukur keluaran, buka lalu tutup S2 untuk menguji satu gangguan, kemudian simpan rakitan.'
        ],
        target: 'Tahap Q1 sendiri menghasilkan sekitar 0,91 Vpp pada kolektor. Rangkaian lengkap menghasilkan sekitar 0,82 Vpp pada beban 1 kΩ, dengan masukan sekitar 0,20 Vpp pada 10 Hz.',
        check: 'Kamu bisa menunjukkan penguatan pada tahap Q1, mengukur kembali keluaran setelah perbaikan, dan menyimpan rangkaian.'
      }
    ],
    assembly: {
      title: 'Rakit dari skema', button: 'Buka lab dengan sumber uji', diagramLink: 'Perbesar skema',
      lead: 'Catu B1 9 V, G1, FG1 10 Hz, dan sakelar uji S1 serta S2 sudah terpasang. Biarkan kedua sakelar tertutup saat mengukur rangkaian sehat.',
      diagram: 'Skema amplifier mono dengan Q1 common-emitter, Q2 emitter follower, dan beban R6 setelah kapasitor C2.',
      partsHeading: 'Komponen dan nilai', partColumns: ['Komponen', 'Setelan'],
      placement: 'Letakkan komponen mengikuti skema. Putar R1 sampai R6 sekali supaya terminalnya berada di atas dan bawah. Biarkan kapasitor dan transistor pada orientasi awal.',
      wiringHeading: 'Sambungan terminal', wireColumns: ['Dari', 'Ke'],
      branching: 'Pilih Kabel, lalu sentuh terminal awal dan terminal tujuan. Bila satu baris punya beberapa tujuan, ulangi dari terminal awal. Pada Q1 dan Q2, B di kiri, C di kanan atas, dan E di kanan bawah.',
      probe: 'CH1 sudah terpasang pada FG1 dan referensi pada G1. Pindahkan CH2 dari kolektor Q1 ke terminal atas R6, lalu pilih kembali 0,2 V pada CH2 Volt/div.',
      run: 'Jalankan dan tunggu sekitar 2 detik agar keluaran stabil. Buka S2 untuk melihat keluaran mendatar, lalu tutup dan ukur kembali. Simpan melalui File → Simpan. Di ponsel, pilih Lainnya → Simpan.',
      ...assemblyTables('id', {
        top: 'atas', bottom: 'bawah', left: 'kiri', right: 'kanan',
        headings: ['Tahap 1 · Penguat Q1', 'Tahap 2 · Buffer Q2 dan beban'],
        checks: [
          'Tambahkan R1–R4, Q1, dan C1. Setelah sambungan tahap ini lengkap, pasang CH2 pada Q1 C dan pilih 2 V pada CH2 Volt/div. Jalankan. Jika bacaan mendekati 0,91 Vpp, hentikan simulasi dan lanjut ke tahap 2.',
          'Tambahkan Q2, R5, C2, dan R6. Hubungan langsung Q1 C ke Q2 B membawa sinyal sekaligus bias untuk Q2. C2 meneruskan sinyal ke R6 setelah tegangan DC pada emitor dipisahkan.'
        ]
      })
    }
  },
  en: {
    title: 'Amplifier Repair',
    intro: 'Measure the supply and bias, trace a signal through two amplifier stages, and diagnose faults in the Virtual Lab. Finish by building a two-transistor mono amplifier from a schematic.',
    preparation: 'If you are new to the Virtual Lab, start with the beginner’s guide to attaching probes and wiring components.',
    scaled: 'The generator uses a low test frequency so the waveforms are easy to inspect. The final load is a 1 kΩ test resistor. Use the virtual instruments to read the results.',
    result: 'Save your mono amplifier. Record the readings at Q1 and at load R6, plus three readings for one case: healthy, faulty, and repaired.',
    modules: [
      {
        title: 'Identify amplifier blocks and instruments',
        goal: 'Locate the supply, ground, input, voltage gain stage, buffer, and load.',
        steps: [
          'Open the mono amplifier. Trace FG1 through S2 and C1 to the base of Q1. Follow the Q1 collector to the Q2 base, then the Q2 emitter through C2 to load R6. Locate B1, S1, and ground G1.',
          'Select Start. Open the multimeter in DC voltage mode. The red probe measures the right terminal of S1 and COM is at G1. Record the supply voltage.',
          'Open the oscilloscope. CH1 reads FG1 and CH2 reads R6. Use Vpp to measure the difference between the highest and lowest points of each waveform.'
        ],
        target: 'The supply is 9 V DC. The CH1 input is about 0.20 Vpp and the CH2 output is about 0.82 Vpp. Both are about 10 Hz.',
        check: 'You can locate the supply and signal paths and choose the correct instrument and reference for each measurement.'
      },
      {
        title: 'Measure the supply and transistor bias',
        goal: 'Check DC at the base, emitter, and collector with the test signal disconnected.',
        steps: [
          'Open the bias circuit. S1 starts closed and the example is prepared without a generator. Open the multimeter in DC voltage mode and keep COM at G1.',
          'Move the red probe to Q1 B, E, and C in turn. Record the readings with R2 at 10 kΩ.',
          'Set R2 to 2.2 kΩ and select Apply. Repeat the measurements. Return R2 to 10 kΩ and confirm the original readings come back.'
        ],
        target: 'In the healthy circuit, B is about 1.51 V, E about 0.81 V, and C about 5.22 V. At R2 = 2.2 kΩ, B drops to about 0.40 V, E approaches 0 V, and C rises towards 9 V.',
        check: 'You can show that changing the bias moves the transistor voltages while the supply stays at 9 V.'
      },
      {
        title: 'Measure gain and identify clipping',
        goal: 'Measure common-emitter gain and see how the waveform flattens with too much input.',
        steps: [
          'Open the common-emitter example and select Start. Read CH2 Vpp at the base and CH1 Vpp at the collector. Compare the positions of the waveform peaks.',
          'Divide CH1 Vpp by CH2 Vpp for the gain magnitude. In the oscilloscope settings, set CH1 Volt/div to 5 V so the upper limit is visible.',
          'Select FG1 and raise the amplitude from 0.2 Vpp to 2 Vpp. Look for a flat top on CH1 near the supply. Return FG1 to 0.2 Vpp and check the waveform again.'
        ],
        target: 'CH2 is about 0.196 Vpp and CH1 is about 0.91 Vpp. The collector waveform is inverted and gain is about 4.65. Under clipping, the top approaches 9 V.',
        check: 'You can calculate gain, identify a clipped peak, and restore the sine wave.'
      },
      {
        title: 'Test the buffer and load',
        goal: 'Compare the voltage at a 330 Ω load with a direct connection and an emitter follower.',
        steps: [
          'Open the emitter follower, select Start, then select Through buffer. Record CH1 Vpp at the source and CH2 Vpp at the load.',
          'Select Direct. Measure CH2 again with the 330 Ω load connected to the source through the 1 kΩ resistor.',
          'Select Through buffer again and verify that the voltage at the load recovers.'
        ],
        target: 'The input stays at 1 Vpp. The load reads about 0.25 Vpp through the direct path and 0.97 Vpp through the buffer.',
        check: 'You can show the effect of the direct load and measure the improvement when the buffer is restored.'
      },
      {
        title: 'Diagnose amplifier faults',
        goal: 'Distinguish supply, input path, bias, and load faults on the same amplifier.',
        steps: [
          'Run the mono amplifier until it settles. Record the 9 V supply, about 0.20 Vpp on CH1, and about 0.82 Vpp on CH2. Restore each setting before starting the next case.',
          'Open supply. Open S1 and measure DC on its right terminal. Watch CH2. If a residual trace remains, wait a few seconds or select Reset to 0 V, then Start. Close S1 and confirm the output recovers.',
          'Open input path. Open S2. CH1 at FG1 still has a signal while CH2 at R6 is flat. To check beyond the switch, move CH2 to Q1 B and choose 1 V for CH2 Volt/div. Close S2, return CH2 to the top of R6, and set its scale back to 0.2 V.',
          'Incorrect bias. Keep COM at G1 and move the red probe to Q1 C. Note that the healthy collector swings around 5 V. Change R2 from 10 kΩ to 2.2 kΩ. Measure again and watch CH2 flatten after the transient. Restore R2 to 10 kΩ.',
          'Heavy load. Move the red probe back to the right terminal of S1. Change R6 from 1 kΩ to 47 Ω and compare CH2 amplitude. Check that the supply and FG1 signal are still present. Restore R6 to 1 kΩ and verify the output returns.'
        ],
        target: 'With S1 open, the supply after the switch is near 0 V. With S2 open, FG1 stays at 0.20 Vpp and the load goes flat. At R2 = 2.2 kΩ, the Q1 collector is about 8.63 V. At R6 = 47 Ω, the output is about 0.22 Vpp. The output returns to about 0.82 Vpp after each repair.',
        check: 'You can explain how the readings distinguish all four cases. For a flat output, use the trace when the Vpp field shows a dash.'
      },
      {
        title: 'Build a two-transistor mono amplifier',
        goal: 'Build and test Q1 first, then add the Q2 buffer and load.',
        example: 'See the completed circuit',
        steps: [
          'Open the completed example to find Q1, Q2, C1, and C2.',
          'Open the lab with the test source below. Complete the Q1 connections and measure at its collector before adding Q2.',
          'After the Q1 readings match, add Q2, C2, and the load. Measure the output, open and close S2 to test a fault, then save the circuit.'
        ],
        target: 'Q1 on its own produces about 0.91 Vpp at the collector. The completed circuit gives about 0.82 Vpp into the 1 kΩ load for about 0.20 Vpp at 10 Hz.',
        check: 'You can demonstrate gain at Q1, confirm the output after repair, and save the build.'
      }
    ],
    assembly: {
      title: 'Build from the schematic', button: 'Open the lab with the test source', diagramLink: 'Enlarge the schematic',
      lead: 'The 9 V source B1, G1, 10 Hz generator FG1, and test switches S1 and S2 are prewired. Keep both switches closed for healthy-circuit measurements.',
      diagram: 'Mono amplifier schematic with common-emitter Q1, emitter-follower Q2, and R6 after coupling capacitor C2.',
      partsHeading: 'Parts and values', partColumns: ['Part', 'Setting'],
      placement: 'Place the parts as shown. Rotate R1 through R6 once so their terminals are at the top and bottom. Leave the capacitors and transistors in their original orientation.',
      wiringHeading: 'Terminal connections', wireColumns: ['From', 'To'],
      branching: 'Choose Wire, then tap the starting terminal and the destination. If a row lists several destinations, start again at the same terminal. On Q1 and Q2, B is at the left, C at the upper right, and E at the lower right.',
      probe: 'CH1 is already on FG1 and the reference is at G1. Move CH2 from the Q1 collector to the top of R6 and return CH2 Volt/div to 0.2 V.',
      run: 'Start and wait about two seconds for the output to settle. Open S2 to see the output go flat, then close it and measure again. Use File → Save. On a phone, use More → Save.',
      ...assemblyTables('en', {
        top: 'top', bottom: 'bottom', left: 'left', right: 'right',
        headings: ['Stage 1 · Q1 voltage amplifier', 'Stage 2 · Q2 buffer and load'],
        checks: [
          'Add R1–R4, Q1, and C1. Once this stage is wired, attach CH2 to Q1 C and choose 2 V for CH2 Volt/div. Start the simulation. If the reading is near 0.91 Vpp, stop the simulation and continue to stage 2.',
          'Add Q2, R5, C2, and R6. The direct link from Q1 C to Q2 B carries the signal and sets the Q2 bias. C2 passes the signal to R6 while blocking the emitter’s steady DC voltage.'
        ]
      })
    }
  }
};
