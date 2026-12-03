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
        'Di HP, buka Lainnya → Layar penuh. Gunakan tombol layar penuh lagi untuk kembali.'
      ], [['fullscreen', 'Tampilan layar penuh dengan panel Komponen, kanvas Hukum Ohm, dan panel Properti R1.']]],
      ['ukur-tegangan', 'Ukur tegangan dengan multimeter',
        ['Pilih Ukur. Di desktop, Multimeter terbuka di kanan skema. Di HP, pengaturan terbuka di bawah. Gunakan Tegangan DC, port V/Ω untuk probe merah, dan COM untuk probe hitam.', 'Pilih Pasang kedua probe. Ketuk terminal R1 yang menuju positif B1, lalu ujung R1 yang menuju negatif B1. Di HP, panel menciut saat kamu memilih probe. Gunakan Atur untuk membuka pengaturan lagi.', 'Periksa hasil 12 V di panel kanan pada desktop atau di atas kanvas saat panel HP diciutkan.'],
        [['meter', 'Probe merah dan hitam terpasang pada kedua ujung R1. Multimeter membaca 12 V.'],
          ['meter-phone', 'Kontrol kedua probe dan hasil 12 V pada layar HP.']]],
      ['ubah-resistor', 'Ubah resistor dan bandingkan arus',
        ['Pilih R1 pada skema dan buka Properti jika panel belum terlihat. Masukkan 2 dengan satuan kΩ, lalu pilih Terapkan.', 'Mulai dari 1 kΩ, arusnya 12 mA. Pada 2 kΩ, hasilnya 6 mA. Baca arus di panel R1.'],
        [['resistor', 'Panel R1 menampilkan 2 kΩ dan arus 6 mA setelah diterapkan.']]],
      ['rakit-dari-nol', 'Rakit dari nol dan coba lepas kabel',
        ['Buka File → Baru di desktop atau File di HP, lalu pilih Rakit dari nol. Pilih Baterai, lalu ketuk kisi. Ulangi untuk Resistor dan Ground. Di HP, panel Komponen menciut setiap kali kamu memilih alat.', 'Pilih Kabel. Ketuk positif B1 lalu salah satu terminal R1. Sambungkan ujung lain R1 ke negatif B1 dan hubungkan negatif B1 ke ground. Pilih Jalankan.', 'Ketuk badan kabel untuk memilihnya, lalu pilih Hapus kabel di atas skema. Pasang lagi dengan mengetuk dua terminal yang tadi dihubungkan.'],
        [['parts', 'Panel Komponen di HP. Pilih Kabel untuk menutup panel dan kembali ke kanvas.'],
          ['wire-start', 'Terminal pertama dipilih sebelum menyambungkannya ke R1.'], ['wire-remove', 'Kabel terpilih dan tombol Hapus kabel di atas skema.'],
          ['wire-done', 'Rangkaian dengan baterai, resistor, dan ground setelah kabel dipasang kembali.']]],
      ['simpan-rangkaian', 'Simpan rangkaian dan lanjut latihan',
        ['Pilih File → Simpan di desktop atau Lainnya → Simpan di HP, beri nama rangkaian, lalu pilih Simpan perubahan.', 'Di desktop, pilih File → Buka. Di HP, buka File. Kemudian pilih Rangkaian Saya. Untuk memulihkan pekerjaan setelah memuat ulang Lab, buka File dan pilih Lanjutkan draf.'],
        [['save', 'Dialog Simpan rangkaian lokal dengan kolom nama dan tombol Simpan perubahan.'],
          ['saved', 'Tab Rangkaian Saya di Explorer menampilkan rangkaian yang tersimpan di browser.']]]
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
        'On a phone, open More → Full screen. Use the full-screen control again to return.'
      ], [['fullscreen', 'Full-screen view with Components, the Ohm’s law canvas, and Properties for R1.']]],
      ['measure-voltage', 'Measure voltage with the multimeter',
        ['Select Measure. The multimeter opens beside the schematic on desktop and below it on a phone. Use DC voltage, V/Ω for the red probe, and COM for the black probe.', 'Select Place both probes. Tap the R1 lead connected to B1 positive, then the R1 lead connected to B1 negative. On a phone, the panel collapses when you pick a probe. Select Settings to reopen it.', 'Check for 12 V in the right panel on desktop or above the canvas with the phone panel collapsed.'],
        [['meter', 'The red and black probes are attached across R1 and the multimeter reads 12 V.'],
          ['meter-phone', 'Probe controls and the 12 V reading in the mobile layout.']]],
      ['change-resistance', 'Change the resistor and compare current',
        ['Select R1 on the schematic and open Properties if the panel is closed. Enter 2 with kΩ as the unit, then select Apply.', 'Read the current in the R1 panel. It changes from 12 mA at 1 kΩ to 6 mA at 2 kΩ.'],
        [['resistor', 'The R1 panel shows 2 kΩ and 6 mA after applying the change.']]],
      ['build-from-scratch', 'Build from scratch and remove a wire',
        ['Open File → New on desktop or File on a phone, then select Build from scratch. Select Battery and tap the grid. Repeat for Resistor and Ground. On phones, Parts closes after each tool selection.', 'Select Wire. Tap B1 positive, then either R1 terminal. Connect the other R1 terminal to B1 negative and connect B1 negative to ground. Select Start.', 'Tap the body of a wire to select it, then select Delete wire above the schematic. Reconnect it by tapping the same two terminals.'],
        [['parts', 'Components on a phone. Select Wire to close the panel and return to the canvas.'],
          ['wire-start', 'The first terminal is selected before connecting it to R1.'], ['wire-remove', 'A wire is selected and its Delete wire control is visible above the schematic.'],
          ['wire-done', 'The battery, resistor, and ground after reconnecting the wire.']]],
      ['save-the-circuit', 'Save your circuit and keep practicing',
        ['Select File → Save on desktop or More → Save on a phone, name the circuit, and select Save changes.', 'On desktop, select File → Open. On a phone, open File. Then select My Circuits. To restore your unsaved work after reloading the Lab, open File and select Resume draft.'],
        [['save', 'The local save dialog with the circuit name field and Save changes button.'],
          ['saved', 'The My Circuits tab in Explorer lists circuits saved in this browser.']]]
    ]
  }
};

const screenshotSizes = {
  start: [1280, 720],
  fullscreen: [1280, 720],
  meter: [1280, 720],
  'meter-phone': [390, 844],
  resistor: [322, 405],
  parts: [390, 844],
  'wire-start': [390, 844],
  'wire-remove': [390, 844],
  'wire-done': [390, 844],
  save: [640, 320],
  saved: [980, 440]
};

export function tutorialImage(lang, shot) {
  const [width, height] = screenshotSizes[shot];
  return { file: `tutorial-${lang}-${shot}.jpg`, width, height };
}
