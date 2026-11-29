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
        ['Buka contoh Hukum Ohm lewat tombol di atas.', 'Kenali B1, baterai 12 V, dan R1, resistor 1 kΩ.', 'Pilih Jalankan. Bacaan pertama muncul di atas kanvas. Pilih R1 untuk melihat rinciannya di panel Pengukuran.'],
        [['start', 'Tombol Jalankan di bilah atas dan skema Hukum Ohm di tengah ruang kerja.']]],
      ['ukur-tegangan', 'Ukur tegangan dengan multimeter',
        ['Pilih Ukur sendiri atau buka Alat ukur dan pilih Multimeter. Gunakan Tegangan DC, port V/Ω untuk probe merah, dan COM untuk probe hitam.', 'Pilih Pasang kedua probe. Ketuk terminal R1 yang menuju positif B1, lalu ujung R1 yang menuju negatif B1.', 'Periksa hasil 12 V pada bilah bacaan di atas kanvas.'],
        [['meter', 'Probe merah dan hitam terpasang pada kedua ujung R1. Multimeter membaca 12 V.'],
          ['meter-phone', 'Kontrol kedua probe dan hasil 12 V pada layar HP.']]],
      ['ubah-resistor', 'Ubah resistor dan bandingkan arus',
        ['Pilih R1 pada skema dan buka Detail jika panel belum terlihat. Masukkan 2 dengan satuan kΩ, lalu pilih Terapkan.', 'Mulai dari 1 kΩ, arusnya 12 mA. Pada 2 kΩ, hasilnya 6 mA. Baca arus di panel R1.'],
        [['resistor', 'Panel R1 menampilkan 2 kΩ dan arus 6 mA setelah diterapkan.']]],
      ['rakit-dari-nol', 'Rakit dari nol dan coba lepas kabel',
        ['Pilih Rakit dari nol pada layar awal atau di Kontrol. Pilih Baterai, lalu ketuk kisi. Ulangi untuk Resistor dan Ground. Di HP, panel Komponen menutup setiap kali kamu memilih alat.', 'Buka Komponen dan pilih Kabel. Ketuk positif B1 lalu salah satu terminal R1. Sambungkan ujung lain R1 ke negatif B1 dan hubungkan negatif B1 ke ground. Pilih Jalankan.', 'Ketuk badan kabel untuk memilihnya, lalu pilih Hapus kabel di atas skema. Pasang lagi dengan mengetuk dua terminal yang tadi dihubungkan.'],
        [['parts', 'Panel Komponen di HP. Pilih Kabel untuk menutup panel dan kembali ke kanvas.'],
          ['wire-start', 'Terminal pertama dipilih sebelum menyambungkannya ke R1.'], ['wire-remove', 'Kabel terpilih dan tombol Hapus kabel di atas skema.'],
          ['wire-done', 'Rangkaian dengan baterai, resistor, dan ground setelah kabel dipasang kembali.']]],
      ['simpan-rangkaian', 'Simpan rangkaian dan lanjut latihan',
        ['Di Kontrol, pilih Simpan, beri nama rangkaian, lalu pilih Simpan perubahan.', 'Pilih Buka di panel Kontrol untuk memuat rangkaian yang sudah disimpan. Untuk melanjutkan draf yang belum disimpan setelah memuat ulang lab, pilih Lanjutkan draf.'],
        [['save', 'Dialog Simpan rangkaian lokal dengan kolom nama dan tombol Simpan perubahan.'],
          ['saved', 'Dialog Buka menampilkan rangkaian yang sudah disimpan di browser.']]]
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
        ['Open the Ohm’s law example using the button above.', 'Find B1, the 12 V battery, and R1, the 1 kΩ resistor.', 'Select Start to see a reading above the canvas. Select R1 for more detail in Measurements.'],
        [['start', 'The Start button in the top bar and the Ohm’s law schematic in the workspace.']]],
      ['measure-voltage', 'Measure voltage with the multimeter',
        ['Select Measure it yourself, or open Instruments (Measure on phones) and choose Multimeter. Use DC voltage, V/Ω for the red probe, and COM for the black probe.', 'Select Place both probes. Tap the R1 lead connected to B1 positive, then the R1 lead connected to B1 negative.', 'Check for 12 V in the reading above the canvas.'],
        [['meter', 'The red and black probes are attached across R1 and the multimeter reads 12 V.'],
          ['meter-phone', 'Probe controls and the 12 V reading in the mobile layout.']]],
      ['change-resistance', 'Change the resistor and compare current',
        ['Select R1 on the schematic and open Details if the panel is closed. Enter 2 with kΩ as the unit, then select Apply.', 'Read the current in the R1 panel. It changes from 12 mA at 1 kΩ to 6 mA at 2 kΩ.'],
        [['resistor', 'The R1 panel shows 2 kΩ and 6 mA after applying the change.']]],
      ['build-from-scratch', 'Build from scratch and remove a wire',
        ['Select Build from scratch on the welcome screen or in Controls. Select Battery and tap the grid. Repeat for Resistor and Ground. On phones, Parts closes after each tool selection.', 'Open Parts and select Wire. Tap B1 positive, then either R1 terminal. Connect the other R1 terminal to B1 negative and connect B1 negative to ground. Select Start.', 'Tap the body of a wire to select it, then select Delete wire above the schematic. Reconnect it by tapping the same two terminals.'],
        [['parts', 'Components on a phone. Select Wire to close the panel and return to the canvas.'],
          ['wire-start', 'The first terminal is selected before connecting it to R1.'], ['wire-remove', 'A wire is selected and its Delete wire control is visible above the schematic.'],
          ['wire-done', 'The battery, resistor, and ground after reconnecting the wire.']]],
      ['save-the-circuit', 'Save your circuit and keep practicing',
        ['In Controls, select Save, name the circuit, and select Save changes.', 'Select Open in Controls to load a saved circuit. To restore your unsaved work after reloading the lab, select Resume draft.'],
        [['save', 'The local save dialog with the circuit name field and Save changes button.'],
          ['saved', 'The Open dialog lists circuits saved in this browser.']]]
    ]
  }
};

const screenshotSizes = {
  start: [1268, 702],
  meter: [1268, 701],
  'meter-phone': [386, 842],
  resistor: [246, 278],
  parts: [384, 841],
  'wire-start': [382, 809],
  'wire-remove': [382, 834],
  'wire-done': [382, 834],
  save: [518, 214],
  saved: [518, 236]
};

export function tutorialImage(lang, shot) {
  const [width, height] = screenshotSizes[shot];
  return { file: `tutorial-${lang}-${shot}.jpg`, width, height };
}
