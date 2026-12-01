import {
  soundSystemFaults, soundSystemMixerSlug, soundSystemOutputSlug, soundSystemParts,
  soundSystemSlug, soundSystemToneSlug, soundSystemWiring
} from '../lab-assets/sound-system-templates.mjs';

export const soundSystemModuleIds = ['signal-path', 'mixer-gain', 'tone-bypass', 'output-stage', 'troubleshooting', 'assembly'];
export const soundSystemModuleExamples = [soundSystemSlug, soundSystemMixerSlug, soundSystemToneSlug, soundSystemOutputSlug, soundSystemSlug, soundSystemSlug];

function assemblyTables(lang, stageCopy, words) {
  const number = new Intl.NumberFormat(lang);
  const parts = new Map(soundSystemParts.map(item => [item[0], item]));
  const terminal = endpoint => {
    const [id, pin] = endpoint.split(':');
    if (pin === 'g') return id;
    if (pin === 'p' || pin === 'n') return `${id} ${pin === 'p' ? '+' : '−'}`;
    if (id.startsWith('U')) return `${id} ${{ plus: '+', minus: '−', out: 'OUT', high: 'V+', low: 'V−' }[pin]}`;
    if (id === 'T1') return `${id} ${pin.toUpperCase()}`;
    const [, , , rotation] = parts.get(id);
    const ends = rotation === 90 ? [words.top, words.bottom] : [words.left, words.right];
    return `${id} ${ends[pin === 'a' ? 0 : 1]}`;
  };
  return {
    parts: soundSystemParts.map(([id, type, value, rotation]) => {
      const name = words[type];
      const setting = type === 'resistor' ? (value >= 1000 ? `${number.format(value / 1000)} kΩ` : `${value} Ω`)
        : type === 'capacitor' ? `${number.format(value)} µF`
        : type === 'switch' ? words.closed : type === 'changeover' ? 'Bypass (A)' : '';
      return [id, [name, setting, rotation ? words.vertical : ''].filter(Boolean).join(' · ')];
    }),
    wiringStages: soundSystemWiring.map((stage, i) => ({
      title: stageCopy[i][0], check: stageCopy[i][1],
      rows: stage.map(([from, ...to]) => [terminal(from), to.map(terminal).join(', ')])
    }))
  };
}

export const soundSystemCourse = {
  id: {
    title: 'Montir Sound System',
    intro: 'Rakit dan perbaiki sound system mono dua input di Virtual Lab. Enam modul memandu kamu mengukur sinyal dari mixer dan kontrol nada sampai amplifier dan beban speaker.',
    preparation: 'Mulai dari modul 1. Jika baru memakai Virtual Lab, pelajari cara memasang kabel dan probe dulu.',
    scaled: 'Semua praktik memakai sumber sinus virtual dan catu ±2 V terhadap G1. R7 sebesar 8 Ω mewakili beban speaker. Frekuensi uji 5–20 Hz dipakai untuk pengukuran di osiloskop.',
    result: 'Simpan satu rakitan mono dua input. Catat Vpp untuk A, B, A+B, serta Filter aktif dan Bypass. Tambahkan satu catatan perbaikan yang menunjukkan bacaan sebelum dan sesudah.',
    modules: [
      {
        title: 'Baca jalur sinyal',
        goal: 'Ikuti dua sumber melalui mixer, kontrol nada, dan penguat hingga satu beban.',
        steps: [
          'Buka contoh sehat. FG1 (A) adalah sinus 0,30 Vpp dan FG2 (B) 0,20 Vpp pada 10 Hz. S1, S2, dan S3 tertutup. T1 pada Bypass. Jalankan dan tunggu Vpp muncul di osiloskop.',
          'Pertahankan REF pada G1 dan CH1 pada FG1 +. Pilih probe CH2, lalu ketuk terminal yang akan diukur. Ulangi untuk R1 kiri, R2 kiri, U1 OUT, T1 C, U2 +, U2 OUT, dan R7 atas. Catat setiap Vpp.',
          'Gunakan 0,2 V/div untuk CH2 saat membaca U1 OUT dan T1 C. Kembalikan ke 0,1 V/div saat membaca U2 dan beban. Setelah memindah probe, tunggu satu siklus penuh tampil.'
        ],
        target: 'CH1 dan R1 kiri 0,29–0,31 Vpp. R2 kiri 0,19–0,21 Vpp. U1 OUT dan T1 C 0,98–1,02 Vpp. U2 +, U2 OUT, dan R7 atas 0,24–0,26 Vpp.',
        check: 'Kamu bisa menunjuk tahap yang menjumlahkan input dan melihat penurunan level dari T1 C ke U2 +.'
      },
      {
        title: 'Setel gain dan campur dua input',
        goal: 'Uji kontribusi tiap input dan temukan kapan penguatan mixer membuat puncak gelombang terpotong.',
        steps: [
          'Buka contoh mixer. Tetap gunakan FG1 0,30 Vpp dan FG2 0,20 Vpp pada 10 Hz. CH1 membaca FG1 + dan CH2 membaca U1 OUT terhadap G1.',
          'Untuk A saja, tutup S1 dan buka S2. Untuk B saja, buka S1 dan tutup S2. Tutup keduanya untuk A+B. Setelah setiap perubahan, tunggu grafik stabil dan catat CH2.',
          'Dengan kedua input tersambung, pilih R3 dan ubah ke 100 kΩ. Atur CH2 ke 1 V/div. Bandingkan sinus CH1 dengan kedua puncak CH2. Pulihkan R3 ke 20 kΩ dan CH2 ke 0,2 V/div.'
        ],
        target: 'U1 OUT membaca 0,58–0,62 Vpp untuk A, 0,38–0,42 Vpp untuk B, dan 0,98–1,02 Vpp untuk A+B. Saat clipping, puncak CH2 mendatar di sekitar −2 dan +2 V, sedangkan CH1 tetap sekitar 0,30 Vpp. Setelah R3 dipulihkan, CH2 kembali sekitar 1,00 Vpp.',
        check: 'Kamu bisa menunjukkan bahwa perubahan bentuk pertama terjadi di mixer dan membuat puncaknya kembali bulat.'
      },
      {
        title: 'Uji kontrol nada dan bypass',
        goal: 'Ukur peredaman filter RC pada dua frekuensi dengan level input yang sama.',
        steps: [
          'Buka contoh kontrol nada. FG1 0,30 Vpp dan FG2 0,20 Vpp pada 20 Hz. CH1 di U1 OUT dan CH2 di T1 C terhadap G1. Pastikan C1 2,2 µF dan Jalankan.',
          'Pilih T1, lalu ukur CH2 pada Filter aktif dan Bypass. Biarkan grafik stabil setelah masing-masing perubahan. Catat CH1 juga sebagai pembanding.',
          'Atur FG1 dan FG2 ke 5 Hz, pertahankan amplitudonya, dan setel Waktu/div ke 50 ms. Ulang dari waktu 0 agar kedua sinus kembali sefase, lalu Jalankan. Bandingkan Filter aktif dengan Bypass lagi.'
        ],
        target: 'Pada Bypass, CH1 dan CH2 sekitar 1,00 Vpp di kedua frekuensi. Saat Filter aktif, CH2 0,56–0,61 Vpp pada 20 Hz dan 0,83–0,89 Vpp pada 5 Hz. CH1 tetap sekitar 1,00 Vpp.',
        check: 'Kamu bisa menunjukkan angka yang membuktikan filter lebih meredam 20 Hz daripada 5 Hz.'
      },
      {
        title: 'Uji power amplifier dan beban 8 Ω',
        goal: 'Ukur masukan dan keluaran pengikut tegangan U2 ketika menggerakkan beban R7.',
        steps: [
          'Buka contoh penguat 8 Ω. FG1 0,30 Vpp dan FG2 0,20 Vpp pada 10 Hz. T1 pada Bypass, S1 sampai S3 tertutup, dan REF di G1.',
          'Jalankan. CH1 berada di U2 + dan CH2 di R7 atas. Catat Vpp serta bentuk gelombang, lalu ukur lagi dengan CH2 di U2 OUT.',
          'Kembalikan CH2 ke R7 atas. Buka S3 dan ukur lagi. Pindahkan CH2 ke U2 OUT dan cek apakah sinyal masih sampai ke ujung sebelum kabel. Tutup S3 lalu ukur ulang di R7.'
        ],
        target: 'Saat sehat, U2 +, U2 OUT, dan R7 atas 0,24–0,26 Vpp dengan puncak sinus utuh. Pada R7, ini setara dengan arus puncak sekitar 16 mA. Saat S3 terbuka, R7 mendekati 0 Vpp dan U2 OUT tetap sekitar 0,25 Vpp.',
        check: 'Kamu bisa menentukan apakah sinyal hilang di penguat atau pada sambungan ke beban.'
      },
      {
        title: 'Diagnosis dan perbaiki empat gangguan',
        goal: 'Bandingkan dengan rangkaian sehat. Untuk setiap gejala, temukan titik terakhir yang normal dan titik pertama yang menyimpang.',
        steps: [
          'Jalankan contoh sehat dan catat CH1 serta CH2. Pada T1 Bypass, FG1 sekitar 0,30 Vpp, U1 OUT sekitar 1,00 Vpp, dan R7 sekitar 0,25 Vpp.',
          'Buka satu kasus dan Jalankan. Ikuti titik ukurnya, catat penyebab yang kamu duga, lalu lakukan perbaikan. Gunakan langkah yang sama untuk keempat kasus.',
          'Ukur kembali setelah perbaikan dan bandingkan angkanya dengan kondisi sehat pada frekuensi serta posisi T1 yang sama.'
        ],
        target: 'Setiap kasus mempunyai bacaan awal dan bacaan setelah pulih di bawah. Ketiga kasus selain kontrol nada memakai 10 Hz dan T1 Bypass. Kasus kontrol nada memakai kedua sumber pada 20 Hz.',
        check: 'Kamu punya empat catatan yang masing-masing memuat penyebab, titik ukur, dan perubahan hasil setelah perbaikan.',
        exercises: [
          { slug: soundSystemFaults.input, label: 'Kasus 1 · Input A hilang', instruction: 'CH1 di FG1 + sekitar 0,30 Vpp, tetapi keluaran U1 hanya membawa B. Buka S2 untuk menguji A saja. Pindahkan CH2 ke R1 kiri, lalu ke U1 OUT. Tutup S1 untuk memulihkan A, lalu tutup S2.', target: 'Saat S1 putus, U1 OUT sekitar 0,40 Vpp dengan B dan mendekati 0 Vpp saat B dimatikan. Setelah S1 pulih, U1 OUT 0,58–0,62 Vpp dengan A saja dan 0,98–1,02 Vpp dengan A+B.' },
          { slug: soundSystemFaults.clipping, label: 'Kasus 2 · Puncak mixer terpotong', instruction: 'CH1 di FG1 + dan CH2 di U1 OUT. Cari puncak yang mulai mendatar di CH2, lalu ubah R3 dari 100 kΩ ke 20 kΩ.', target: 'CH1 tetap sekitar 0,30 Vpp. Puncak U1 awalnya datar di sekitar ±2 V. Setelah perbaikan, U1 OUT kembali sinus 0,98–1,02 Vpp.' },
          { slug: soundSystemFaults.tone, label: 'Kasus 3 · Filter terlalu meredam', instruction: 'Bandingkan CH1 di U1 OUT dengan CH2 di T1 C pada 20 Hz. Uji Bypass, kembalikan ke Filter aktif, lalu ganti C1 dari 22 µF ke 2,2 µF.', target: 'CH2 0,07–0,09 Vpp saat bermasalah dan sekitar 1,00 Vpp pada Bypass. Setelah C1 diperbaiki, CH2 pada Filter aktif 0,56–0,61 Vpp.' },
          { slug: soundSystemFaults.load, label: 'Kasus 4 · Kabel beban putus', instruction: 'Bandingkan CH1 di U2 OUT dengan CH2 di R7 atas. Tutup kembali S3, lalu cek kedua kanal.', target: 'Saat bermasalah, U2 OUT 0,24–0,26 Vpp dan R7 mendekati 0 Vpp. Setelah S3 ditutup, keduanya 0,24–0,26 Vpp.' }
        ]
      },
      {
        title: 'Rakit sound system mono sendiri',
        goal: 'Rakit mixer, filter dengan bypass, dan penguat keluaran dari workspace berkabel sumber saja.',
        example: 'Lihat contoh rakitan lengkap',
        steps: [
          'Buka workspace awal dari bagian rakitan. Tambahkan komponen dalam urutan tabel agar penomorannya sama dengan skema.',
          'Sambungkan dan cek tahap mixer, lanjutkan ke kontrol nada, lalu rakit U2 dan beban. Setelah selesai memasang kabel, pindahkan CH2 ke R7 atas.',
          'Jalankan uji A, B, A+B, dan Filter aktif. Setelah itu kembali ke Bypass, buka S3, telusuri dari U2 OUT ke R7, dan pulihkan rangkaian sebelum menyimpan.'
        ],
        target: 'Pada 10 Hz dengan Bypass, R7 membaca 0,14–0,16 Vpp untuk A, 0,09–0,11 Vpp untuk B, dan 0,24–0,26 Vpp untuk A+B. Dengan A+B dan Filter aktif, R7 sekitar 0,18–0,21 Vpp. Saat S3 terbuka R7 mendekati 0 Vpp. Menutup S3 pada Bypass mengembalikan A+B ke sekitar 0,25 Vpp.',
        check: 'Buka ulang rakitan yang disimpan dan cek sinyal A+B di R7. Catat perubahan bacaan saat gangguan dan setelah pemulihan.'
      }
    ],
    assembly: {
      title: 'Rakit dari skema', button: 'Buka workspace awal', diagramLink: 'Perbesar skema',
      lead: 'FG1, FG2, B1, B2, dan G1 sudah terpasang. B1 + adalah catu +2 V. B2 − adalah catu −2 V. Semua pengukuran mengacu pada G1.',
      diagram: 'Skema mono dua input dengan mixer U1, pemilih bypass T1, penguat U2, dan beban R7 8 Ω.',
      partsHeading: 'Komponen dan nilai', partColumns: ['Komponen', 'Setelan'],
      placement: 'Ikuti urutan tabel. Susun komponen seperti di skema agar titik ukur mudah dijangkau. Putar C1, R6, dan R7 sekali agar terminalnya berada di atas dan bawah.',
      wiringHeading: 'Sambungan per tahap', wireColumns: ['Dari', 'Ke'],
      branching: 'Pilih Kabel, ketuk terminal awal, lalu tujuan. Jika ada lebih dari satu tujuan, buat satu kabel dari terminal awal ke tiap tujuan. Pada T1, A di kiri atas memilih Bypass, B di kiri bawah memilih Filter aktif, dan C di kanan menuju R5.',
      probe: 'REF sudah berada di G1 dan CH1 di FG1 +. Untuk tiap cek, pilih probe CH2 dan ketuk terminal yang disebutkan. Gunakan 0,2 V/div pada keluaran mixer dan T1 C serta 0,1 V/div pada R7 atas.',
      run: 'Simpan lewat File → Simpan. Di HP, pilih Lainnya → Simpan. Buka lagi dan ulangi uji A+B pada Bypass.',
      ...assemblyTables('id', [
        ['Tahap 1 · Susun mixer', 'Pasang S1, R1, S2, R2, U1, dan R3. Jalankan dengan S1 dan S2 tertutup. CH2 di U1 OUT membaca sekitar 1,00 Vpp.'],
        ['Tahap 2 · Pasang kontrol nada', 'Jeda, lalu pasang R4, T1, C1, R5, dan R6. Jalankan lagi. Pada Bypass, CH2 di T1 C sekitar 1,00 Vpp dan di R5 kanan sekitar 0,25 Vpp.'],
        ['Tahap 3 · Pasang penguat dan beban', 'Jeda, lalu pasang U2, S3, dan R7. Tutup S3. Jalankan dan cek CH2 di R7 atas. Pada Bypass dengan dua input, hasilnya sekitar 0,25 Vpp.']
      ], { left: 'kiri', right: 'kanan', top: 'atas', bottom: 'bawah', vertical: 'vertikal', closed: 'tertutup', resistor: 'Resistor', switch: 'Sakelar', changeover: 'Sakelar alih', capacitor: 'Kapasitor', opamp: 'Op-amp' })
    }
  },
  en: {
    title: 'Sound System Repair',
    intro: 'Build and repair a two-input mono sound system in the Virtual Lab. Six modules guide you through measuring the mixer, tone control, amplifier, and speaker load.',
    preparation: 'Start with module 1. If you are new to the Virtual Lab, learn to wire parts and place probes first.',
    scaled: 'All exercises use virtual sine sources and ±2 V rails relative to G1. The 8 Ω resistor R7 models the speaker load. Test frequencies from 5 to 20 Hz are used for oscilloscope measurements.',
    result: 'Save a two-input mono build. Record Vpp for A, B, A+B, Filter on, and Bypass. Add a repair note with before and after readings.',
    modules: [
      {
        title: 'Trace the signal path',
        goal: 'Follow two sources through the mixer, tone control, and amplifier to one load.',
        steps: [
          'Open the working example. FG1 (A) is a 0.30 Vpp sine and FG2 (B) a 0.20 Vpp sine, both at 10 Hz. S1, S2, and S3 are closed. T1 is on Bypass. Run until Vpp appears on the scope.',
          'Keep REF on G1 and CH1 on FG1 +. Select the CH2 probe and tap the terminal to measure. Repeat at R1 left, R2 left, U1 OUT, T1 C, U2 +, U2 OUT, and R7 top. Record each Vpp reading.',
          'Use 0.2 V/div on CH2 to read U1 OUT and T1 C. Return to 0.1 V/div for U2 and the load. Wait for a complete cycle after each probe move.'
        ],
        target: 'CH1 and R1 left read 0.29–0.31 Vpp. R2 left reads 0.19–0.21 Vpp. U1 OUT and T1 C read 0.98–1.02 Vpp. U2 +, U2 OUT, and R7 top read 0.24–0.26 Vpp.',
        check: 'You can identify the stage that combines both inputs and see the drop in level from T1 C to U2 +.'
      },
      {
        title: 'Set gain and mix two inputs',
        goal: 'Measure the contribution from each input and see when mixer gain clips the waveform peaks.',
        steps: [
          'Open the mixer example. Keep FG1 at 0.30 Vpp and FG2 at 0.20 Vpp, both at 10 Hz. CH1 reads FG1 + and CH2 reads U1 OUT relative to G1.',
          'For A only, close S1 and open S2. For B only, open S1 and close S2. Close both for A+B. After each change, let the trace settle and record CH2.',
          'With both inputs connected, select R3 and set it to 100 kΩ. Set CH2 to 1 V/div. Compare the CH1 sine wave with both CH2 peaks. Restore R3 to 20 kΩ and CH2 to 0.2 V/div.'
        ],
        target: 'U1 OUT reads 0.58–0.62 Vpp for A, 0.38–0.42 Vpp for B, and 0.98–1.02 Vpp for A+B. During clipping, CH2 flattens near −2 V and +2 V while CH1 remains around 0.30 Vpp. Restoring R3 brings CH2 back to about 1.00 Vpp.',
        check: 'You can show where the waveform first clips and restore the rounded peaks.'
      },
      {
        title: 'Test tone control and bypass',
        goal: 'Measure the RC filter attenuation at two frequencies with the same input levels.',
        steps: [
          'Open the tone example. FG1 is 0.30 Vpp and FG2 is 0.20 Vpp at 20 Hz. CH1 is on U1 OUT and CH2 is on T1 C relative to G1. Check that C1 is 2.2 µF and run.',
          'Select T1 and record CH2 in Filter on and Bypass. Wait for the trace to settle after each change. Record CH1 as a reference.',
          'Set FG1 and FG2 to 5 Hz. Keep the amplitudes and set Time/div to 50 ms. Reset to time zero so both sines start in phase, then run. Compare Filter on with Bypass again.'
        ],
        target: 'On Bypass, both channels read about 1.00 Vpp at either frequency. With Filter on, CH2 reads 0.56–0.61 Vpp at 20 Hz and 0.83–0.89 Vpp at 5 Hz. CH1 stays near 1.00 Vpp.',
        check: 'Your measurements show that the filter attenuates 20 Hz more than 5 Hz.'
      },
      {
        title: 'Test the power amplifier and 8 Ω load',
        goal: 'Measure U2 as a voltage follower while it drives R7.',
        steps: [
          'Open the 8 Ω amplifier example. FG1 is 0.30 Vpp and FG2 is 0.20 Vpp at 10 Hz. T1 is on Bypass, S1 through S3 are closed, and REF is on G1.',
          'Run. CH1 is on U2 + and CH2 is on R7 top. Record the waveform and Vpp, then measure again with CH2 on U2 OUT.',
          'Put CH2 back on R7 top. Open S3 and measure again. Move CH2 to U2 OUT and look for the signal before the load lead. Close S3 and retest R7.'
        ],
        target: 'With the circuit working, U2 +, U2 OUT, and R7 top read 0.24–0.26 Vpp with rounded sine peaks. This is about 16 mA peak through R7. With S3 open, R7 is near 0 Vpp while U2 OUT stays near 0.25 Vpp.',
        check: 'You can tell whether the signal is lost in the amplifier or at the connection to the load.'
      },
      {
        title: 'Diagnose and repair four faults',
        goal: 'Compare with a working circuit. Find the last normal point and the first abnormal point for every symptom.',
        steps: [
          'Run the working example and record CH1 and CH2. With T1 on Bypass, FG1 reads about 0.30 Vpp, U1 OUT 1.00 Vpp, and R7 0.25 Vpp.',
          'Open one case and run it. Follow the measurement points, write down your suspected cause, and repair it. Repeat for all four cases.',
          'Measure again after each repair. Compare with the working circuit at the same frequency and T1 position.'
        ],
        target: 'Each case below gives the fault and recovery readings. The tone case uses both sources at 20 Hz. The other three cases use 10 Hz and T1 on Bypass.',
        check: 'You have four repair notes that show the cause, measurement point, and before and after readings.',
        exercises: [
          { slug: soundSystemFaults.input, label: 'Case 1 · Missing input A', instruction: 'CH1 on FG1 + is about 0.30 Vpp, but U1 passes only B. Open S2 to test A alone. Move CH2 to R1 left, then U1 OUT. Close S1 to restore A, then close S2.', target: 'With S1 open, U1 OUT is about 0.40 Vpp with B and near 0 Vpp when B is turned off. After S1 is restored, U1 OUT is 0.58–0.62 Vpp with A alone and 0.98–1.02 Vpp with A+B.' },
          { slug: soundSystemFaults.clipping, label: 'Case 2 · Clipped mixer peaks', instruction: 'CH1 is on FG1 + and CH2 is on U1 OUT. Find where the peaks first flatten on CH2, then change R3 from 100 kΩ to 20 kΩ.', target: 'CH1 stays near 0.30 Vpp. U1 initially flattens near ±2 V. After repair, U1 OUT returns to a 0.98–1.02 Vpp sine wave.' },
          { slug: soundSystemFaults.tone, label: 'Case 3 · Excessive tone attenuation', instruction: 'Compare CH1 at U1 OUT with CH2 at T1 C at 20 Hz. Test Bypass, return to Filter on, then change C1 from 22 µF to 2.2 µF.', target: 'CH2 reads 0.07–0.09 Vpp with the fault and about 1.00 Vpp on Bypass. With C1 repaired, CH2 reads 0.56–0.61 Vpp on Filter on.' },
          { slug: soundSystemFaults.load, label: 'Case 4 · Open load lead', instruction: 'Compare CH1 on U2 OUT with CH2 on R7 top. Close S3, then recheck both channels.', target: 'With the fault, U2 OUT reads 0.24–0.26 Vpp and R7 is near 0 Vpp. After S3 is closed, both read 0.24–0.26 Vpp.' }
        ]
      },
      {
        title: 'Build your own mono sound system',
        goal: 'Build the mixer, bypassable filter, and output stage from a workspace with prewired sources.',
        example: 'See the completed build',
        steps: [
          'Open the starter workspace from the build section. Add the parts in table order so the labels match the schematic.',
          'Wire and check the mixer, continue with the tone control, and then build U2 and the load. Attach CH2 to R7 top after wiring.',
          'Run the A, B, A+B, and Filter on tests. Return to Bypass, open S3, trace from U2 OUT to R7, and restore the circuit before saving.'
        ],
        target: 'At 10 Hz in Bypass, R7 reads 0.14–0.16 Vpp for A, 0.09–0.11 Vpp for B, and 0.24–0.26 Vpp for A+B. With A+B and Filter on, R7 reads about 0.18–0.21 Vpp. With S3 open, R7 is near 0 Vpp. Closing S3 in Bypass brings A+B back to about 0.25 Vpp.',
        check: 'Reopen the saved build and check A+B at R7. Record the readings with the fault and after recovery.'
      }
    ],
    assembly: {
      title: 'Build from the schematic', button: 'Open the starter workspace', diagramLink: 'Enlarge the schematic',
      lead: 'FG1, FG2, B1, B2, and G1 are already wired. B1 + is the +2 V rail. B2 − is the −2 V rail. All measurements use G1 as the reference.',
      diagram: 'Two-input mono schematic with mixer U1, bypass selector T1, amplifier U2, and 8 Ω load R7.',
      partsHeading: 'Parts and settings', partColumns: ['Part', 'Setting'],
      placement: 'Follow the table order. Arrange the parts as in the schematic so measurements are easy to reach. Rotate C1, R6, and R7 once to put their terminals at the top and bottom.',
      wiringHeading: 'Connections by stage', wireColumns: ['From', 'To'],
      branching: 'Choose Wire, tap the start terminal, then the destination. If a row lists multiple destinations, run a separate wire from the start to each one. On T1, A at upper left selects Bypass, B at lower left selects Filter on, and C at right feeds R5.',
      probe: 'REF is already on G1 and CH1 is on FG1 +. For each check, select the CH2 probe and tap the listed terminal. Use 0.2 V/div at the mixer output and T1 C, and 0.1 V/div at R7 top.',
      run: 'Use File → Save. On a phone, choose More → Save. Reopen and run the A+B test again in Bypass.',
      ...assemblyTables('en', [
        ['Stage 1 · Wire the mixer', 'Add S1, R1, S2, R2, U1, and R3. Run with S1 and S2 closed. CH2 on U1 OUT reads about 1.00 Vpp.'],
        ['Stage 2 · Add tone control', 'Pause and add R4, T1, C1, R5, and R6. Resume. In Bypass, CH2 reads about 1.00 Vpp at T1 C and 0.25 Vpp at R5 right.'],
        ['Stage 3 · Add the amplifier and load', 'Pause and add U2, S3, and R7. Close S3. Run and check CH2 on R7 top. In Bypass with both inputs it reads about 0.25 Vpp.']
      ], { left: 'left', right: 'right', top: 'top', bottom: 'bottom', vertical: 'vertical', closed: 'closed', resistor: 'Resistor', switch: 'Switch', changeover: 'Selector switch', capacitor: 'Capacitor', opamp: 'Op-amp' })
    }
  }
};
