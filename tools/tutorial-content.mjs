export const tutorial = {
  id: {
    title: 'Panduan Pemula Virtual Lab',
    intro: 'Jalankan contoh Hukum Ohm, ukur tegangan, lalu rakit rangkaian pertama dengan mengikuti layar lab.',
    cta: 'Coba Hukum Ohm di Lab',
    promoTitle: 'Baru pertama kali di Virtual Lab?',
    promoText: 'Ikuti panduan bergambar untuk menjalankan rangkaian pertama, memasang kabel, dan membaca multimeter.',
    promoLink: 'Buka Panduan Pemula',
    navLink: 'Panduan Pemula',
    content: 'Langkah panduan',
    meter: 'Latihan multimeter',
    article: 'Baca artikel Hukum Ohm',
    steps: [
      ['jalankan-contoh', 'Jalankan contoh pertama',
        ['Buka contoh Hukum Ohm lewat tombol di atas.', 'Kenali B1, baterai 12 V, dan R1, resistor 1 kΩ.', 'Pilih Jalankan. Bacaan pertama muncul di atas kanvas. Pilih R1 untuk melihat rinciannya di panel Properti.'],
        [['start', 'Tombol Jalankan di bilah atas dan skema Hukum Ohm di tengah ruang kerja.']]],
      ['layar-penuh', 'Perbesar ruang kerja', [
        'Di desktop, pilih Layar penuh di toolbar. Panel Komponen, kanvas, dan Properti tetap berdampingan.',
        'Di HP, buka Lainnya → Layar penuh. Gunakan tombol layar penuh lagi untuk kembali. Jika label terlalu kecil, pilih komponen lalu Properti → Fokus komponen. Paskan rangkaian mengembalikan tampilan seluruh skema.'
      ], [['fullscreen', 'Tampilan layar penuh dengan panel Komponen, kanvas Hukum Ohm, dan panel Properti R1.']]],
      ['ukur-tegangan', 'Ukur tegangan dengan multimeter',
        ['Pilih Ukur. Di desktop, Multimeter terbuka di kanan skema. Di HP, pengaturan terbuka di bawah. Gunakan Tegangan DC, port V/Ω untuk probe merah, dan COM untuk probe hitam.', 'Pilih Pasang kedua probe. Ketuk terminal R1 yang menuju positif B1, lalu ujung R1 yang menuju negatif B1. Di HP, panel menciut saat kamu memilih probe. Gunakan Atur untuk membuka pengaturan lagi.', 'Periksa hasil 12 V di panel kanan pada desktop atau di atas kanvas saat panel HP diciutkan.'],
        [['meter', 'Probe merah (M) dan hitam (COM) terpasang pada kedua ujung R1. Multimeter membaca 12 V.'],
          ['meter-phone', 'Indikator 2/2 probe dan hasil 12 V di atas skema pada HP.']]],
      ['ubah-resistor', 'Ubah resistor dan bandingkan arus',
        ['Pilih R1 pada skema dan buka Properti jika panel belum terlihat. Masukkan 2 dengan satuan kΩ, lalu pilih Terapkan.', 'Mulai dari 1 kΩ, arusnya 12 mA dan dayanya 144 mW. Pada 2 kΩ dengan 12 V yang sama, hasilnya 6 mA dan 72 mW. Baca arus di panel R1.'],
        [['resistor', 'Panel R1 menampilkan 2 kΩ dan arus 6 mA setelah diterapkan.']]],
      ['simpan-rangkaian', 'Simpan latihan 2 kΩ dan buka kembali', [
        'Pilih File → Simpan di desktop atau Lainnya → Simpan di HP. Beri nama Latihan Hukum Ohm dan pilih Simpan perubahan. File tersimpan di browser pada perangkat ini.',
        'Muat ulang halaman. Buka File → Buka di desktop atau File di HP. Di Rangkaian Saya, pilih Buka pada Latihan Hukum Ohm. Pilih Jalankan dan periksa R1 masih 2 kΩ dengan arus 6 mA.'
      ], [['save', 'Nama Latihan Hukum Ohm pada dialog simpan.'],
          ['saved', 'Rangkaian Saya berisi latihan yang disimpan.'], ['reopen', 'R1 tetap 2 kΩ setelah latihan dibuka kembali.']]],
      ['rakit-dari-nol', 'Rakit rangkaian baru dan perbaiki kabel', [
        'Pilih File → Baru di desktop atau File di HP, lalu Rakit dari nol. Buka Komponen, pilih Baterai dan ketuk kisi. Ulangi untuk Resistor dan Ground. Di HP, buka lagi panel untuk setiap komponen. Pakai nilai awal 12 V dan 1 kΩ.',
        'Pilih Kabel. Ketuk positif B1, lalu terminal kiri R1. Sambungkan ujung kanan R1 ke negatif B1. Sambungkan negatif B1 ke G1. Setelah ada tiga kabel, pilih Jalankan.',
        'Keluar dari alat Kabel. Ketuk bagian tengah kabel dari positif B1 ke R1. Jika beberapa kabel berdekatan, pilih pasangan terminalnya. Pilih Hapus kabel. Cari celah pada rangkaian yang kini hanya memiliki dua kabel.',
        'Ketuk lagi positif B1, lalu terminal kiri R1. Periksa tiga kabel dan ukur tegangan di R1 seperti pada langkah 3. Hasilnya kembali 12 V.',
        'Tunggu hingga draf tersimpan sebelum memuat ulang. Pilih File → Lanjutkan draf, lalu Jalankan. Periksa tiga kabel dan R1 senilai 1 kΩ. Latihan 2 kΩ tetap ada di Rangkaian Saya.'
      ], [['parts', 'Panel Komponen di atas proyek kosong pada HP.'],
          ['wire-start', 'Positif B1 sudah dipilih. Belum ada kabel.'], ['wire-remove', 'Kabel dari B1 ke R1 terpilih dengan tombol Hapus kabel.'],
          ['gap', 'Celah antara positif B1 dan R1 setelah satu kabel dihapus.'], ['wire-done', 'Tiga kabel terpasang kembali dan multimeter menunjukkan 12 V.'],
          ['resume', 'Lanjutkan draf tersedia di File.'], ['reloaded', 'Ketiga kabel dan resistor 1 kΩ setelah pemulihan draf.']]]
    ]
  },
  en: {
    title: 'Virtual Lab Beginner’s Guide',
    intro: 'Run the Ohm’s law example, measure voltage, and wire your first circuit by following the lab screenshots.',
    cta: 'Try Ohm’s Law in the Lab',
    promoTitle: 'First time in the Virtual Lab?',
    promoText: 'Follow the illustrated guide to run your first circuit, connect wires, and read the multimeter.',
    promoLink: 'Open the Beginner’s Guide',
    navLink: 'Beginner’s Guide',
    content: 'Guide steps',
    meter: 'Multimeter practice',
    article: 'Read the Ohm’s law article',
    steps: [
      ['run-the-example', 'Run your first example',
        ['Open the Ohm’s law example using the button above.', 'Find B1, the 12 V battery, and R1, the 1 kΩ resistor.', 'Select Start to see a reading above the canvas. Select R1 for more detail in Properties.'],
        [['start', 'The Start button in the top bar and the Ohm’s law schematic in the workspace.']]],
      ['full-screen', 'Give the workspace more room', [
        'On desktop, select Full screen in the toolbar. Components, the canvas, and Properties stay side by side.',
        'On a phone, open More → Full screen. Use the full-screen control again to return. For a small label, select the component and choose Properties → Focus part. Use Fit circuit to see the whole schematic again.'
      ], [['fullscreen', 'Full-screen view with Components, the Ohm’s law canvas, and Properties for R1.']]],
      ['measure-voltage', 'Measure voltage with the multimeter',
        ['Select Measure. The multimeter opens beside the schematic on desktop and below it on a phone. Use DC voltage, V/Ω for the red probe, and COM for the black probe.', 'Select Place both probes. Tap the R1 lead connected to B1 positive, then the R1 lead connected to B1 negative. On a phone, the panel collapses when you pick a probe. Select Settings to reopen it.', 'Check for 12 V in the right panel on desktop or above the canvas with the phone panel collapsed.'],
        [['meter', 'The red (R) and black (COM) probes are attached across R1 and the multimeter reads 12 V.'],
          ['meter-phone', 'The phone shows 2/2 probes and 12 V above the circuit.']]],
      ['change-resistance', 'Change the resistor and compare current',
        ['Select R1 on the schematic and open Properties if the panel is closed. Enter 2 with kΩ as the unit, then select Apply.', 'Read the current in the R1 panel. It changes from 12 mA at 1 kΩ to 6 mA at 2 kΩ. At the same 12 V, power falls from 144 mW to 72 mW.'],
        [['resistor', 'The R1 panel shows 2 kΩ and 6 mA after applying the change.']]],
      ['save-the-circuit', 'Save and reopen the 2 kΩ exercise', [
        'Choose File → Save on desktop or More → Save on a phone. Enter Ohm’s law practice and choose Save changes. This browser keeps the circuit on this device.',
        'Reload the page. Choose File → Open on desktop or File on a phone. Under My Circuits, choose Open next to Ohm’s law practice. Select Start and check that R1 still reads 2 kΩ with 6 mA flowing.'
      ], [['save', 'Ohm’s law practice in the local save dialog.'],
          ['saved', 'The saved exercise under My Circuits.'], ['reopen', 'R1 still reads 2 kΩ in the reopened exercise.']]],
      ['build-from-scratch', 'Wire a new circuit and repair a connection', [
        'Choose File → New on desktop or File on a phone, then Build from scratch. Open Parts, select Battery and tap the grid. Repeat for Resistor and Ground. On phones, reopen Parts for each component. Keep the initial 12 V and 1 kΩ.',
        'Choose Wire. Tap B1 positive, then the left R1 terminal. Connect the right R1 terminal to B1 negative. Connect B1 negative to G1. With all three wires in place, select Start.',
        'Exit the Wire tool. Tap the middle of the wire between B1 positive and R1. If several wires are close together, choose the terminal pair. Select Delete wire. Find the gap in the circuit with two wires left.',
        'Tap B1 positive and the left R1 terminal again. Check for three wires and measure across R1 as in step 3. The reading returns to 12 V.',
        'Wait for the draft to be saved and reload the page. Choose File → Resume draft, then Start. Check for all three wires and the 1 kΩ resistor. The 2 kΩ exercise remains under My Circuits.'
      ], [['parts', 'The phone shows Components over a new blank project.'],
          ['wire-start', 'B1 positive is selected before the first wire is connected.'], ['wire-remove', 'The B1 to R1 wire is selected and Delete wire is visible.'],
          ['gap', 'The gap from B1 positive to R1 after one wire is removed.'], ['wire-done', 'All three wires are back and the meter reads 12 V.'],
          ['resume', 'Resume draft in the File menu.'], ['reloaded', 'All three wires and the 1 kΩ resistor in the recovered draft.']]]
    ]
  }
};

const screenshotSizes = {
  start: [1280, 720], fullscreen: [1280, 720], meter: [1280, 720], 'meter-phone': [390, 844],
  resistor: [1280, 720], save: [1280, 720], saved: [1280, 720], reopen: [1280, 720],
  parts: [390, 844], 'wire-start': [390, 844], 'wire-remove': [390, 844], 'wire-done': [390, 844],
  gap: [390, 844], resume: [390, 844], reloaded: [390, 844], rms: [390, 844], protocol: [390, 844],
  bode: [1280, 720], diagnosis: [1280, 720], timing: [844, 390]
};

export function tutorialImage(lang, shot) {
  const [width, height] = screenshotSizes[shot];
  return { file: `tutorial-${lang}-${shot}.jpg`, width, height };
}
