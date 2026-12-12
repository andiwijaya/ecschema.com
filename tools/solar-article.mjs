export const solarArticle = {
  id: {
    breadcrumb: 'Pengisi baterai panel surya',
    schematicAlt: 'Skema Virtual Lab dengan panel PV1, pengendali U1, baterai BAT1, dan sakelar beban S1 seri dengan resistor 47 Ω.',
    fullAlt: 'Pada menit 60,5 baterai sudah penuh, arus charger 0 A, dan panel masih menunjukkan 7,2 V. Pengisian berhenti lebih awal pada menit 56,1.',
    partsTitle: 'Cara kerja rangkaian',
    parts: [
      ['PV1 · Panel surya', 'Mengubah cahaya menjadi listrik. Makin rendah irradiansi, makin kecil arus dan daya yang tersedia untuk mengisi.'],
      ['U1 · Pengendali pengisian', 'Membatasi arus, menahan tegangan ketika baterai hampir penuh, lalu memutus keluaran setelah pengisian selesai. Saat gelap, pengendali mencegah arus balik ke panel.'],
      ['BAT1 · Baterai Li-ion satu sel', 'Menyimpan muatan. Isi baterai atau SOC bertambah saat arus bersih positif dan berkurang saat baterai memasok beban.'],
      ['S1 dan R1 · Beban uji', 'Menutup S1 menghubungkan resistor 47 Ω ke baterai. Gunakan cabang ini untuk melihat arus keluar dari baterai ketika charger sudah berhenti.']
    ],
    stepsTitle: 'Praktikum di Virtual Lab',
    steps: [
      ['Siapkan rangkaian', 'Buka di Virtual Lab, lalu pilih Hasil pengisian. Gunakan Isi awal 90% dan cahaya Terang (1.000 W/m²). Biarkan Beban 47 Ω mati. Mulai dengan kecepatan ×60. Di HP, gulir panel Hasil pengisian untuk menemukan kontrol.'],
      ['Ukur tegangan baterai', 'Pilih Ukur, gunakan Tegangan DC, lalu pasang probe merah di BAT1+ dan COM di BAT1−. Saat charger dalam tahap CC, skema akan menunjukkan sekitar 4,185 V dan arus awal 0,500 A. Di HP, panel Ukur dapat diciutkan dengan kembali ke skema.'],
      ['Amati CC, CV, dan Penuh', 'Pilih Jalankan. Pada tahap CC arus bertahan di sekitar 0,500 A. Sekitar menit 3,4 saat masuk CV, tegangan bertahan di 4,20 V dan arus turun. Pilih ×600 untuk mempercepat tahap ini. Setelah sekitar 56,06 menit waktu simulasi (56,1 menit pada log), status berubah menjadi Penuh dan Arus charger menunjukkan 0 A. Tegangan panel masih sekitar 7,20 V karena panel terang dalam kondisi rangkaian terbuka.'],
      ['Uji cahaya lemah', 'Pilih Atur ulang agar isi kembali ke 90%. Masukkan cahaya 40 W/m², pilih Terapkan, lalu jalankan. Arus sekitar 0,026 A dengan status Daya panel terbatas. Pilih Gelap untuk melihat arus panel dan charger menjadi 0 A.'],
      ['Biarkan baterai memasok beban', 'Kembalikan cahaya ke Terang dan tunggu Penuh. Aktifkan Beban 47 Ω. Arus charger tetap 0 A, sementara Arus bersih baterai sekitar −0,089 A. Begitu isi turun ke 95% dan cahaya cukup, pengisian berjalan lagi. Ulangi dengan panel Gelap untuk melihat charger menunggu cahaya.']
    ],
    tableTitle: 'Bacaan yang diharapkan',
    tableHeads: ['Kondisi', 'Tegangan baterai', 'Arus charger', 'Arus bersih baterai'],
    tableRows: [
      ['Terang · awal 90% · beban mati', '≈ 4,185 V', '≈ 0,500 A', '≈ +0,500 A'],
      ['Tahap CV · beban mati', '≈ 4,200 V', '0,500 → 0,050 A', '0,500 → 0,050 A'],
      ['Penuh · beban mati', '≈ 4,190 V', '0 A', '0 A'],
      ['Penuh · beban baru dinyalakan', '≈ 4,172 V', '0 A', '≈ −0,089 A'],
      ['Gelap · beban mati', 'Sesuai SOC', '0 A', '0 A']
    ],
    theoryTitle: 'Persamaan dalam simulasi',
    theory: [
      'Panel memakai pendekatan kurva I–V dua segmen pada suhu tetap. Daya maksimum panel adalah 3 W × (cahaya ÷ 1.000 W/m²). Daya keluar charger dibatasi hingga 90% daya yang ditarik dari panel.',
      'Tegangan terminal baterai adalah V₍OC₎ + I₍BAT₎ × 0,20 Ω. Tegangan rangkaian terbuka V₍OC₎ berubah sesuai SOC. Arus bersih I₍BAT₎ sama dengan arus charger dikurangi arus beban. Untuk baterai 2 Ah, perubahan SOC dalam pecahan adalah arus bersih rata-rata × durasi dalam detik ÷ 7.200.',
      'Regulasi memakai 0,50 A pada CC, 4,20 V pada CV, dan terminasi sekitar 0,05 A pada akhir CV. Kurva baterai generik dikalibrasi agar terminasi berimpit dengan SOC 100%. Simulasi ini ditujukan untuk mempelajari perilaku pengisian. Desain fisik memerlukan profil pengisian dan proteksi yang sesuai dengan baterai yang dipakai.'
    ],
    checkTitle: 'Cek pemahaman',
    checks: [
      ['Mengapa arus 0 A saat panel masih menunjukkan 7,20 V?', 'Charger berhenti menarik daya. Tegangan yang terbaca adalah tegangan rangkaian terbuka panel.'],
      ['Apakah arus kecil selalu berarti baterai penuh?', 'Cek status dan tegangan baterai. Saat cahaya lemah, daya panel bisa membatasi arus jauh sebelum baterai mencapai tahap CV.'],
      ['Mengapa arus baterai negatif setelah S1 ditutup?', 'Saat charger berhenti, baterai menjadi sumber bagi R1. Arus positif pada panel Hasil didefinisikan sebagai arus yang masuk ke baterai.']
    ]
  },
  en: {
    breadcrumb: 'Solar battery charger',
    schematicAlt: 'Virtual Lab schematic with panel PV1, controller U1, battery BAT1, and 47 Ω load switched by S1.',
    fullAlt: 'At 60.5 min the battery is full, charger current is 0 A and the panel still reads 7.2 V. Charging ended earlier at 56.1 min.',
    partsTitle: 'How the circuit works',
    parts: [
      ['PV1 · Solar panel', 'Converts light into electricity. Less irradiance reduces the current and power available for charging.'],
      ['U1 · Charge controller', 'Limits charging current, holds the voltage near the end of charging, and then turns its output off. In darkness, it blocks reverse current to the panel.'],
      ['BAT1 · Single-cell Li-ion battery', 'Stores charge. State of charge (SOC) increases when net current flows into the battery and decreases when it supplies the load.'],
      ['S1 and R1 · Test load', 'Closing S1 connects a 47 Ω resistor across the battery. Use this branch to observe battery discharge while the charger output is off.']
    ],
    stepsTitle: 'Try it in the Virtual Lab',
    steps: [
      ['Set up the circuit', 'Open the Virtual Lab, then select Charging results. Use 90% Initial charge and Bright irradiance (1,000 W/m²), and leave the 47 Ω load off. Start at ×60 speed. On a phone, scroll inside Charging results to find the controls.'],
      ['Measure battery voltage', 'Open Measure, select DC voltage, and attach the red probe to BAT1+ and COM to BAT1−. During CC, expect about 4.185 V and 0.500 A at the start. On a phone, return to the schematic if the meter covers the terminals.'],
      ['Watch CC, CV, and Full', 'Select Start. In CC, current stays near 0.500 A. At about 3.4 minutes CV begins, and voltage stays near 4.20 V as current tapers. Switch to ×600 to speed up this stage. At about 56.06 minutes of simulated time (56.1 in the log), the status changes to Full and Charger current reads 0 A. The illuminated panel still reads about 7.20 V at open circuit.'],
      ['Test low light', 'Select Reset to return to 90% charge. Set irradiance to 40 W/m², select Apply, and start. Current is about 0.026 A with the Solar power limited status. Select Dark to confirm both panel and charger current fall to 0 A.'],
      ['Let the battery supply a load', 'Restore Bright irradiance and wait for Full. Turn on Load 47 Ω. Charger current remains at 0 A while Net battery current is about −0.089 A. At 95%, charging resumes if there is sufficient light. Repeat with the panel in darkness to see it wait for light.']
    ],
    tableTitle: 'Expected readings',
    tableHeads: ['Condition', 'Battery voltage', 'Charger current', 'Net battery current'],
    tableRows: [
      ['Bright · starts at 90% · load off', '≈ 4.185 V', '≈ 0.500 A', '≈ +0.500 A'],
      ['CV stage · load off', '≈ 4.200 V', '0.500 → 0.050 A', '0.500 → 0.050 A'],
      ['Full · load off', '≈ 4.190 V', '0 A', '0 A'],
      ['Full · load just turned on', '≈ 4.172 V', '0 A', '≈ −0.089 A'],
      ['Dark · load off', 'Depends on SOC', '0 A', '0 A']
    ],
    theoryTitle: 'Equations used in the simulation',
    theory: [
      'The panel uses a two-segment I–V approximation at a fixed temperature. Its maximum power is 3 W × (irradiance ÷ 1,000 W/m²). The charger delivers 90% of the power it draws from the panel.',
      'Battery terminal voltage is V₍OC₎ + I₍BAT₎ × 0.20 Ω. Open-circuit voltage V₍OC₎ varies with SOC. Net battery current I₍BAT₎ equals charger current minus load current. For the 2 Ah battery, the fractional change in SOC is average net current × elapsed seconds ÷ 7,200.',
      'The controller regulates to 0.50 A in CC, 4.20 V in CV, and terminates near 0.05 A at the end of CV. The generic battery curve is set so termination coincides with 100% SOC. This is an educational simulation. Hardware design requires a charge profile and protective circuitry suited to the chosen battery.'
    ],
    checkTitle: 'Check your understanding',
    checks: [
      ['Why does the panel still show 7.20 V at 0 A?', 'The controller has stopped drawing power. The panel voltage is its open-circuit voltage.'],
      ['Does low current always mean a full battery?', 'Check the status and battery voltage. Low light can limit charging current well before the battery reaches CV.'],
      ['Why is battery current negative after closing S1?', 'Once charging has stopped, the battery supplies R1. The Results panel defines positive battery current as current flowing into the battery.']
    ]
  }
};
