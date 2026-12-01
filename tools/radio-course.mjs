export const radioModuleIds = ['supply', 'audio', 'mw', 'sw', 'fm', 'assembly'];
export const radioModuleExamples = ['power-supply-12v', 'bjt-common-emitter', 'radio-mw-am', 'radio-sw-tuning', 'radio-fm-slope', 'radio-mw-am'];

export const radioCourse = {
  id: {
    menu: 'Kursus',
    indexIntro: 'Ikuti latihan elektronika langkah demi langkah di Virtual Lab ECSchema.',
    title: 'Montir Radio',
    intro: 'Belajar membaca skema, mengukur penerima MW, SW, dan FM, serta melacak gangguan. Di akhir kursus, kamu merakit sendiri penerima MW dari skema di Virtual Lab.',
    preparation: 'Siapkan browser dan biasakan diri memasang probe serta menyambungkan komponen. Jika baru pertama kali memakai lab, mulai dari panduan pemula.',
    scaled: 'Pembawa radio memakai frekuensi yang diskalakan agar penalaan dan deteksi bisa diamati di Virtual Lab. Vpp adalah selisih tegangan antara puncak tertinggi dan terendah.',
    start: 'Mulai Modul 1',
    share: 'Bagikan kursus',
    contents: 'Daftar modul',
    steps: 'Langkah praktik',
    target: 'Bacaan yang diharapkan',
    check: 'Cek selesai',
    open: 'Buka simulasi',
    newTab: 'tab baru',
    previous: 'Modul sebelumnya',
    next: 'Modul berikutnya',
    finish: 'Bukti selesai kursus',
    result: 'Simpan penerima MW rakitanmu. Catat hasil ukur MW, SW, dan FM, serta satu diagnosis yang menunjukkan pembacaan sebelum dan sesudah perbaikan.',
    modules: [
      {
        title: 'Baca skema dan ukur catu daya',
        goal: 'Temukan jalur catu, ground, dan keluaran regulator sebelum menelusuri sinyal radio.',
        steps: [
          'Buka contoh catu daya 12 V. Temukan VR1, kapasitor C1 di sisi masuk, dan beban R2 di sisi keluar.',
          'Pilih Jalankan. Buka Osiloskop, lalu tunggu grafik stabil. CH1 membaca masukan regulator dan CH2 membaca keluaran dengan ground yang sama.',
          'Bandingkan Vmin dan Vmax pada kedua kanal. Pilih VR1 untuk melihat status regulator dan catat hasilnya.'
        ],
        target: 'CH1 sekitar 17 V dengan sedikit riak. CH2 sekitar 12 V dan hampir datar pada beban awal.',
        check: 'Kamu bisa menunjukkan letak masukan, keluaran, dan ground, serta menjelaskan kenapa tegangan CH1 beriak dan CH2 lebih stabil.'
      },
      {
        title: 'Telusuri jalur audio',
        goal: 'Gunakan sinyal uji untuk memeriksa apakah penguat audio meneruskan dan memperkuat sinyal.',
        steps: [
          'Buka contoh penguat common-emitter. Pilih Jalankan dan tunggu grafik berulang dengan stabil.',
          'Di Osiloskop, baca Vpp CH2 pada basis Q1 sebagai masukan dan Vpp CH1 pada kolektor Q1 sebagai keluaran.',
          'Bagi Vpp keluaran dengan Vpp masukan untuk mendapatkan besar penguatan. Bandingkan posisi puncak kedua gelombang.'
        ],
        target: 'CH2 sekitar 0,196 Vpp, CH1 sekitar 0,91 Vpp. Penguatan sekitar 4,65 kali dan gelombang keluaran terbalik.',
        check: 'Kamu bisa menunjukkan sisi masuk dan keluar penguat serta menghitung penguatan dari dua bacaan.'
      },
      {
        title: 'Ikuti detektor AM pada radio MW',
        goal: 'Bedakan sinyal pembawa di rangkaian penala dari sinyal yang sudah dipulihkan di keluaran.',
        steps: [
          'Buka contoh MW. Pada skema, ikuti sinyal uji menuju L1 dan C1, lalu ke S1, dioda D1, dan filter RC.',
          'Pilih Jalankan. Tunggu waktu simulasi mencapai sekitar 3 s, lalu buka Osiloskop.',
          'Lihat pembawa yang cepat pada CH1. Catat Frekuensi dan Vpp CH2 setelah detektor dan filter.'
        ],
        target: 'Pembawa pada skala latihan sekitar 15 Hz. Keluaran CH2 sekitar 1 Hz dan 2,77 Vpp.',
        check: 'Kamu bisa menunjukkan tempat pembawa masuk ke detektor dan titik keluaran yang membawa modulasi.'
      },
      {
        title: 'Setel penerima AM gelombang pendek',
        goal: 'Buktikan bahwa perubahan kapasitor penala dapat melemahkan sinyal yang diterima.',
        steps: [
          'Buka contoh SW dan jalankan sekitar 3 s. Catat Vpp CH2 pada setelan awal C1 sebesar 32,3 µF.',
          'Pilih C1, masukkan 112,6 µF di Properti, lalu pilih Terapkan. Di pengaturan Osiloskop, pilih sumber trigger CH1 dan level 0 V.',
          'Pilih Ulang dari 0 V dan jalankan kembali. Bandingkan ayunan CH2 dengan hasil awal. Kembalikan C1 ke 32,3 µF dan trigger ke CH2, level 4 V. Ulangi pengukuran.'
        ],
        target: 'Saat tertala, CH2 sekitar 1 Hz dan 3,53 Vpp. Saat tuning meleset, ayunannya kurang dari 0,31 Vpp.',
        check: 'Kamu bisa menunjukkan setelan yang melemahkan sinyal dan mengembalikannya sampai bacaan normal pulih.',
        note: 'Pada penerima superheterodin, penala diikuti mixer dan osilator lokal yang mengubah pembawa ke frekuensi menengah (IF). Contoh ini memperlihatkan penalaan LC langsung.'
      },
      {
        title: 'Pulihkan sinyal dari pembawa FM',
        goal: 'Amati bagaimana lereng respons penala mengubah variasi frekuensi menjadi variasi tegangan.',
        steps: [
          'Buka contoh FM dan jalankan sekitar 3 s. Catat Frekuensi serta Vpp CH2 saat C1 disetel ke 32,3 µF.',
          'Ubah C1 ke 44 µF dan pilih Terapkan. Atur sumber trigger CH1 dengan level 0 V, lalu pilih Ulang dari 0 V dan jalankan kembali.',
          'Bandingkan ayunan CH2. Kembalikan C1 ke 32,3 µF dan trigger ke CH2, level 3 V. Ukur kembali dari waktu 0.'
        ],
        target: 'Pada lereng penalaan, CH2 sekitar 2 Hz dan 1,28 Vpp. Saat resonansi mendekati pusat pembawa, ayunannya kurang dari 0,38 Vpp.',
        check: 'Kamu bisa menjelaskan kenapa setelan pada lereng respons menghasilkan keluaran yang lebih besar daripada setelan di dekat pusat pembawa.'
      },
      {
        title: 'Diagnosis dan rakit sendiri',
        goal: 'Temukan sambungan putus dengan dua titik ukur. Setelah memperbaikinya, rakit penerima MW sendiri dari skema.',
        example: 'Coba rangkaian MW',
        steps: [
          'Jalankan contoh MW dalam kondisi sehat dan catat CH1 serta CH2.',
          'Pilih S1 dan buka sakelar untuk meniru sambungan putus. Atur trigger ke CH1 dengan level 0 V. Jalankan sekitar satu detik lagi agar kapasitor sempat mengosongkan muatan.',
          'Gunakan CH1 untuk memastikan pembawa masih sampai ke S1. Catat CH2 yang mendekati nol. Tutup S1, kembalikan trigger ke CH2 dengan level 4 V, dan cek keluaran pulih.'
        ],
        target: 'Sebelum dan sesudah perbaikan, CH2 sekitar 1 Hz dan 2,77 Vpp. Saat jalur terbuka, CH1 tetap menampilkan pembawa dan CH2 turun mendekati 0 V.',
        check: 'Ulangi pengukuran pada rakitanmu. Simpan jika CH2 kembali mendekati 1 Hz dan 2,77 Vpp, serta kamu bisa menjelaskan di titik mana sinyal terputus dan kembali pulih.'
      }
    ],
    assembly: {
      title: 'Rakit dari skema',
      button: 'Buka lab dengan sumber uji',
      lead: 'Di tab latihan, tiga generator dan G1 sudah terhubung. Titik di ujung kanan kabel sumber adalah masukan penerima. Susun komponen di sebelah kanannya seperti pada skema.',
      diagram: 'Skema penerima MW dengan penala L1 dan C1, sakelar S1, detektor D1, serta filter RC ke CH2.',
      diagramLink: 'Perbesar skema',
      partsHeading: 'Komponen dan nilai',
      wiringHeading: 'Sambungan terminal',
      partColumns: ['Komponen', 'Setelan'],
      wireColumns: ['Dari', 'Ke'],
      placement: 'Pilih Komponen dan letakkan resistor serta kapasitor mulai dari nomor 1 sesuai tabel agar labelnya sama dengan skema. Untuk mengubah nilai, pilih komponen lalu gunakan panel Properti. Pilih Putar sekali untuk L1, C1, R2, C2, dan C3. Biarkan R1, S1, D1, dan R3 mendatar.',
      branching: 'Gunakan Kabel. Jika satu baris punya beberapa tujuan, sambungkan dari terminal awal yang sama ke tiap tujuan, satu kabel tiap kali. Tambahkan G2 untuk jalur ground di bawah rangkaian.',
      parts: [['R1, R2, R3', '550 Ω, 22 kΩ, 47 kΩ'], ['L1', '1 H'], ['C1, C2, C3', '112,6 µF, 4,7 µF, 1,5 µF'], ['S1, D1, G2', 'Sakelar tertutup, dioda biasa dengan A di kiri, dan ground']],
      wiring: [
        ['Titik ujung sumber', 'R1 kiri'],
        ['R1 kanan', 'L1 atas, C1 atas, dan S1 kiri'],
        ['S1 kanan', 'D1 anoda (A)'],
        ['D1 katoda (K)', 'R2 atas, C2 atas, dan R3 kiri'],
        ['R3 kanan', 'C3 atas'],
        ['G2', 'L1 bawah, C1 bawah, R2 bawah, C2 bawah, dan C3 bawah']
      ],
      probe: 'Pada kontrol Osiloskop, pilih Pasang CH1 dan ketuk R1 kanan. Pasang CH2 di C3 atas. Referensi di G1 sudah terpasang. Trigger awal sudah disetel ke CH2 dengan level 4 V.',
      run: 'Pilih Jalankan. Tunggu sekitar 3 s dan cek Frekuensi serta Vpp CH2. Jika bacaan belum muncul, periksa S1 tertutup, arah D1, dan sambungan ground. Setelah bacaan cocok, pilih File → Simpan. Di ponsel, pilih Lainnya → Simpan.'
    }
  },
  en: {
    menu: 'Courses',
    indexIntro: 'Follow step-by-step electronics exercises in the ECSchema Virtual Lab.',
    title: 'Radio Repair',
    intro: 'Learn to read schematics, measure MW, SW, and FM receivers, and trace faults. Finish by building an MW receiver from a schematic in the Virtual Lab.',
    preparation: 'Use a browser and get familiar with placing probes and wiring components. If you are new to the lab, start with the beginner’s guide.',
    scaled: 'Radio carriers run at scaled frequencies so tuning and detection can be observed in the Virtual Lab. Vpp is the difference between the waveform’s highest and lowest voltages.',
    start: 'Start Module 1',
    share: 'Share course',
    contents: 'Module list',
    steps: 'Practice steps',
    target: 'Expected readings',
    check: 'Completion check',
    open: 'Open simulation',
    newTab: 'new tab',
    previous: 'Previous module',
    next: 'Next module',
    finish: 'Course completion evidence',
    result: 'Save the MW receiver you built. Record your MW, SW, and FM measurements and one diagnosis with readings before and after the repair.',
    modules: [
      {
        title: 'Read the schematic and check the supply',
        goal: 'Locate the supply, ground, and regulator output before tracing the radio signal.',
        steps: [
          'Open the 12 V power supply example. Find VR1, input capacitor C1, and load resistor R2 at the output.',
          'Select Start. Open the oscilloscope and wait for the traces to settle. CH1 reads the regulator input and CH2 reads its output, relative to the same ground.',
          'Compare Vmin and Vmax on both channels. Select VR1 to view the regulator status and record your readings.'
        ],
        target: 'CH1 is around 17 V with some ripple. CH2 is around 12 V and nearly flat with the original load.',
        check: 'You can point to the input, output, and ground, and explain why CH1 has ripple while CH2 is steadier.'
      },
      {
        title: 'Trace the audio path',
        goal: 'Use a test signal to check that the audio amplifier passes and amplifies a signal.',
        steps: [
          'Open the common-emitter amplifier. Select Start and wait for the waveforms to repeat steadily.',
          'In the oscilloscope, read CH2 peak-to-peak voltage at the base of Q1 as the input and CH1 at the collector as the output.',
          'Divide output Vpp by input Vpp to find the gain magnitude. Compare the positions of the two waveforms’ peaks.'
        ],
        target: 'CH2 is around 0.196 Vpp and CH1 is around 0.91 Vpp. Gain is about 4.65 and the output waveform is inverted.',
        check: 'You can point to the amplifier input and output and calculate gain from their readings.'
      },
      {
        title: 'Trace AM detection in an MW receiver',
        goal: 'Distinguish the carrier at the tuned circuit from the recovered signal at the output.',
        steps: [
          'Open the MW example. On the schematic, trace the test signal to L1 and C1, then through S1, diode D1, and the RC filter.',
          'Select Start. Let the simulation run for about 3 s and open the oscilloscope.',
          'Observe the fast carrier on CH1. Record the frequency and Vpp on CH2 after the detector and filter.'
        ],
        target: 'The scaled carrier is about 15 Hz. CH2 output is around 1 Hz and 2.77 Vpp.',
        check: 'You can show where the carrier enters the detector and where the recovered modulation appears.'
      },
      {
        title: 'Tune a shortwave AM receiver',
        goal: 'Show how changing the tuning capacitor can weaken the received signal.',
        steps: [
          'Open the SW example and run it for about 3 s. Record CH2 Vpp with C1 initially set to 32.3 µF.',
          'Select C1, enter 112.6 µF in Properties, and apply it. In the oscilloscope settings, set the trigger source to CH1 and its level to 0 V.',
          'Select Reset to 0 V and start again. Compare the CH2 swing with the original reading. Restore C1 to 32.3 µF and the trigger to CH2 at 4 V. Repeat the measurement.'
        ],
        target: 'When tuned, CH2 is around 1 Hz and 3.53 Vpp. When detuned, its swing is below 0.31 Vpp.',
        check: 'You can show the setting that weakens the signal and restore it until the normal reading returns.',
        note: 'In a superheterodyne receiver, a mixer and local oscillator after the tuner convert the carrier to an intermediate frequency (IF). This example illustrates direct LC tuning.'
      },
      {
        title: 'Recover a signal from an FM carrier',
        goal: 'Observe how the slope of the tuner response turns frequency changes into voltage changes.',
        steps: [
          'Open the FM example and run it for about 3 s. Record CH2 frequency and Vpp with C1 at 32.3 µF.',
          'Set C1 to 44 µF and apply it. Set the trigger to CH1 at 0 V, select Reset to 0 V, and run again.',
          'Compare the CH2 swing. Restore C1 to 32.3 µF and the trigger to CH2 at 3 V. Measure again from time 0.'
        ],
        target: 'On the tuning slope, CH2 is around 2 Hz and 1.28 Vpp. With resonance close to the carrier center, the swing is below 0.38 Vpp.',
        check: 'You can explain why the response slope gives a stronger output than tuning close to the center frequency.'
      },
      {
        title: 'Diagnose and build the receiver',
        goal: 'Find an open connection using two test points. After restoring it, build an MW receiver from the schematic.',
        example: 'Try the MW circuit',
        steps: [
          'Run the healthy MW example and record CH1 and CH2.',
          'Select S1 and open the switch to simulate an open connection. Set the trigger to CH1 at 0 V. Run for about another second so the capacitors can discharge.',
          'Use CH1 to confirm that the carrier still reaches S1. Record CH2 near zero. Close S1, restore the trigger to CH2 at 4 V, and check that the output recovers.'
        ],
        target: 'Before and after the repair, CH2 is around 1 Hz and 2.77 Vpp. With the path open, CH1 still shows the carrier and CH2 falls close to 0 V.',
        check: 'Repeat the measurements on the receiver you built. Save it when CH2 is close to 1 Hz and 2.77 Vpp and you can explain where the signal was interrupted and restored.'
      }
    ],
    assembly: {
      title: 'Build from the schematic',
      button: 'Open the lab with the test source',
      lead: 'The starter tab has three generators already connected to G1. The point at the right end of the source wire is the receiver input. Place the components to its right as shown in the schematic.',
      diagram: 'MW receiver schematic showing the L1 and C1 tuner, switch S1, detector D1, and RC filter to CH2.',
      diagramLink: 'Enlarge schematic',
      partsHeading: 'Parts and values',
      wiringHeading: 'Terminal connections',
      partColumns: ['Part', 'Setting'],
      wireColumns: ['From', 'To'],
      placement: 'Open Parts and place resistors and capacitors in numerical order so their labels match the schematic. Select a component and open Properties to change its value. Rotate L1, C1, R2, C2, and C3 once. Keep R1, S1, D1, and R3 horizontal.',
      branching: 'Use Wire. When a row lists more than one destination, add one wire from the starting terminal to each destination. Add G2 below the circuit for the ground connections.',
      parts: [['R1, R2, R3', '550 Ω, 22 kΩ, 47 kΩ'], ['L1', '1 H'], ['C1, C2, C3', '112.6 µF, 4.7 µF, 1.5 µF'], ['S1, D1, G2', 'Closed switch, standard diode with A on the left, and ground']],
      wiring: [
        ['Test source endpoint', 'R1 left'],
        ['R1 right', 'L1 top, C1 top, and S1 left'],
        ['S1 right', 'D1 anode (A)'],
        ['D1 cathode (K)', 'R2 top, C2 top, and R3 left'],
        ['R3 right', 'C3 top'],
        ['G2', 'L1 bottom, C1 bottom, R2 bottom, C2 bottom, and C3 bottom']
      ],
      probe: 'In the oscilloscope controls, select Place CH1 and tap R1 right. Place CH2 at C3 top. The reference is already connected to G1. The starting trigger is CH2 at 4 V.',
      run: 'Select Start. Wait about 3 s and read CH2 frequency and Vpp. If you get no reading, check that S1 is closed, D1 faces the correct way, and the ground wires are connected. Once the readings match, select File → Save. On a phone, select More → Save.'
    }
  }
};
