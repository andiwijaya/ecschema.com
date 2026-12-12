export const strings = {
  en: {
    app: 'Electronic Virtual Lab', circuits: 'Circuit examples', heading: 'Build, simulate, and measure circuits', article: 'Read the article', share: 'Share',
    new: 'Build from scratch', open: 'Open', save: 'Save', undo: 'Undo', redo: 'Redo', start: 'Start', stop: 'Stop', reset: 'Reset readings',
    parts: 'Components', battery: 'Battery', resistor: 'Resistor', switch: 'Switch', ground: 'Ground', wire: 'Wire', voltprobe: 'Probe', basicProbe: 'Basic voltage probe',
    'solar-panel': 'Solar panel', 'solar-charger': 'Charge controller', rechargeable: 'Rechargeable battery',
    diode: 'Diode', zener: 'Zener diode', led: 'LED', npn: 'NPN', pnp: 'PNP', anode: 'A (anode)', cathode: 'K (cathode)', base: 'B (base)', collector: 'C (collector)', emitter: 'E (emitter)',
    capacitor: 'Capacitor', changeover: 'Two-way switch', chargeTerminal: 'A (charge)', dischargeTerminal: 'B (discharge)', commonTerminal: 'C (common)',
    generator: 'Signal generator', inductor: 'Inductor', mosfet: 'N-channel MOSFET', relay: 'Relay',
    opamp: 'Op-amp', timer555: 'IC 555', not: 'NOT', and: 'AND', or: 'OR', nand: 'NAND', nor: 'NOR', xor: 'XOR', regulator: '12 V regulator',
    uno: 'Arduino Uno R3', esp32: 'ESP32 DevKitC', 'gpio-voltage': '{id} is outside the board voltage range.',
    'gpio-current': 'Current at {id} exceeds the model range. Check the load and other outputs on this net.',
    operatingRegion: 'Operating state', baseVoltage: 'Base–emitter voltage', baseCurrent: 'Base current', emitterCurrent: 'Emitter current', collectorVoltage: 'Collector–emitter voltage', collectorCurrent: 'Collector current',
    regions: { forward: 'Conducting', blocked: 'Blocked', breakdown: 'Reverse breakdown', cutoff: 'Cut-off', active: 'Forward active', saturation: 'Saturated', 'reverse-active': 'Reverse active' }, ledLit: 'Lit', ledDark: 'Dark',
    place: 'Tap the grid to place a component.', connect: 'Tap two terminals to connect them.', pending: 'Tap the second terminal or an existing wire.',
    chooseProbe: 'Tap a terminal or junction for the selected probe.', placed: 'Component placed.', linked: 'Wire connected.', removed: 'Selection removed.',
    duplicateWire: 'These points already have a direct wire, or the circuit has reached its wire limit.', limit: 'The circuit has reached its component or junction limit.',
    inspect: 'Measurements', noSelection: 'Select a component or wire to inspect it.', resistance: 'Resistance', voltage: 'Voltage', current: 'Current', power: 'Power',
    applied: 'Apply', rotate: 'Rotate', remove: 'Delete', branch: 'Add junction', status: 'Simulation', running: 'Running', ready: 'Ready',
    stopped: 'Stopped', invalid: 'Check circuit', valid: 'No circuit warnings', startHint: 'Start the simulation to view readings.', empty: 'Choose a component, then tap the grid.',
    closed: 'Closed', opened: 'Open', toggleSwitch: 'Change switch state', selectP: 'Set + probe', selectN: 'Set − probe', clearProbe: 'Clear probes',
    positive: 'Positive', negative: 'Negative', groundRef: 'Ground (0 V)', noProbe: 'Choose a point for the + probe.', indeterminate: 'Indeterminate',
    groundWarning: 'Add a ground symbol to measure absolute node voltages.', floating: '{count} floating node(s) have no defined voltage relative to ground.',
    short: '{id} is shorted. Open the direct connection across its terminals.', conflict: '{id} conflicts with another ideal voltage source in this circuit.',
    redundant: '{id} shares a voltage constraint. Currents through the affected batteries are indeterminate.', singular: 'The solver could not determine values for part of this circuit.',
    nonconvergent: 'The semiconductor circuit has no stable solution in this model. Check the wiring and drive resistors.', overcurrent: '{id} exceeds the current range of this model. Add a series resistor or increase its value.',
    'capacitor-conflict': 'The connection would force an instant voltage change at {id}. Open the path or add a resistor in series.',
    'inductor-open': '{id} still carries current. Restore a return path for the coil, such as a flyback diode across it.',
    'gate-floating': 'Connect the gate of {id} to a defined voltage relative to its source.',
    'ic-supply': 'Connect both supply pins of {id} within the model’s voltage range.',
    'ic-input': 'The input or reference at {id} is undefined.',
    'ic-unstable': 'The feedback or connected circuit at {id} has no stable state in this model.',
    'ic-output-conflict': 'The output at {id} exceeds 100 mA. Check for a conflicting output or increase the load resistance.',
    'timer-unstable': 'The 555 latch at {id} has no stable state with these connections.',
    'timer-rate': 'The 555 at {id} switches too fast for this simulation window. Increase the timing resistor or capacitor.',
    simulationError: 'The circuit could not be evaluated. Check the model and connections.', invalidResistance: 'Enter a resistance between 1 Ω and 10 MΩ.',
    pan: 'Pan', zoomIn: 'Zoom in', zoomOut: 'Zoom out', fit: 'Fit circuit', showCurrent: 'Show branch current', junction: 'Junction', pin: 'Terminal',
    pinp: '+', pinn: '−', pina: 'A', pinb: 'B', ping: '0 V', saved: 'Circuit saved on this device.',
    saveTitle: 'Save circuit locally', circuitName: 'Circuit name', openTitle: 'Open a circuit', noSaved: 'No circuits saved on this browser.',
    rename: 'Rename', close: 'Close', export: 'Export JSON', import: 'Import JSON', jsonText: 'Paste circuit JSON', chooseFile: 'Choose a local JSON file',
    loadJson: 'Load JSON', download: 'Download JSON', jsonValue: 'Circuit JSON', invalidJson: 'This is not a valid ECSchema circuit (JSON versions 1–10).', storageError: 'Browser storage is unavailable or full.',
    'zener-power': '{id} exceeds the 0.5 W Zener model range. Check the series resistor and supply.',
    loaded: 'Circuit opened.', renamed: 'Saved circuit renamed.', deleted: 'Saved circuit deleted.', unset: 'Unset', untitled: 'Untitled circuit',
    signHelp: 'Meter voltage is red minus COM. Negative battery power means it supplies power.',
    currentHelp: 'A wire with more than one ideal current path can have an indeterminate current.',
    zoomNote: 'Tap two terminals to wire them. Tap a wire to select it.', noValues: 'Readings appear after you start.',
    choiceSave: 'Save changes', titleExamples: 'Practice with circuit examples', pick: 'Load example', lab: 'Virtual Lab', home: 'Home'
  },
  id: {
    app: 'Lab Virtual Elektronika', circuits: 'Contoh rangkaian', heading: 'Rakit, simulasikan, dan ukur rangkaian', article: 'Baca artikel', share: 'Bagikan',
    new: 'Rakit dari nol', open: 'Buka', save: 'Simpan', undo: 'Urungkan', redo: 'Ulangi', start: 'Jalankan', stop: 'Hentikan', reset: 'Reset pembacaan',
    parts: 'Komponen', battery: 'Baterai', resistor: 'Resistor', switch: 'Sakelar', ground: 'Ground', wire: 'Kabel', voltprobe: 'Probe', basicProbe: 'Probe tegangan dasar',
    'solar-panel': 'Panel surya', 'solar-charger': 'Pengendali pengisian', rechargeable: 'Baterai isi ulang',
    diode: 'Dioda', zener: 'Dioda Zener', led: 'LED', npn: 'NPN', pnp: 'PNP', anode: 'A (anoda)', cathode: 'K (katoda)', base: 'B (basis)', collector: 'C (kolektor)', emitter: 'E (emitor)',
    capacitor: 'Kapasitor', changeover: 'Sakelar dua posisi', chargeTerminal: 'A (isi)', dischargeTerminal: 'B (kosongkan)', commonTerminal: 'C (umum)',
    generator: 'Generator sinyal', inductor: 'Induktor', mosfet: 'MOSFET kanal-N', relay: 'Relai',
    opamp: 'Op-amp', timer555: 'IC 555', not: 'NOT', and: 'AND', or: 'OR', nand: 'NAND', nor: 'NOR', xor: 'XOR', regulator: 'Regulator 12 V',
    uno: 'Arduino Uno R3', esp32: 'ESP32 DevKitC', 'gpio-voltage': 'Tegangan pada {id} di luar rentang board.',
    'gpio-current': 'Arus pada {id} melebihi rentang model. Periksa beban dan keluaran lain pada jalur ini.',
    operatingRegion: 'Kondisi kerja', baseVoltage: 'Tegangan basis–emitor', baseCurrent: 'Arus basis', emitterCurrent: 'Arus emitor', collectorVoltage: 'Tegangan kolektor–emitor', collectorCurrent: 'Arus kolektor',
    regions: { forward: 'Menghantar', blocked: 'Memblokir', breakdown: 'Breakdown balik', cutoff: 'Cut-off', active: 'Aktif maju', saturation: 'Saturasi', 'reverse-active': 'Aktif balik' }, ledLit: 'Menyala', ledDark: 'Padam',
    place: 'Ketuk kisi untuk menempatkan komponen.', connect: 'Ketuk dua terminal untuk menyambungkannya.', pending: 'Ketuk terminal kedua atau salah satu kabel.',
    chooseProbe: 'Ketuk terminal atau titik sambung untuk probe aktif.', placed: 'Komponen ditambahkan.', linked: 'Kabel tersambung.', removed: 'Pilihan dihapus.',
    duplicateWire: 'Kedua titik sudah terhubung langsung, atau jumlah kabel sudah mencapai batas.', limit: 'Jumlah komponen atau titik sambung sudah mencapai batas.',
    inspect: 'Pengukuran', noSelection: 'Pilih komponen atau kabel untuk melihat detailnya.', resistance: 'Resistansi', voltage: 'Tegangan', current: 'Arus', power: 'Daya',
    applied: 'Terapkan', rotate: 'Putar', remove: 'Hapus', branch: 'Buat titik sambung', status: 'Simulasi', running: 'Berjalan', ready: 'Siap',
    stopped: 'Berhenti', invalid: 'Periksa rangkaian', valid: 'Tidak ada peringatan rangkaian', startHint: 'Jalankan simulasi untuk melihat hasil.', empty: 'Pilih komponen, lalu ketuk kisi.',
    closed: 'Tertutup', opened: 'Terbuka', toggleSwitch: 'Ubah posisi sakelar', selectP: 'Atur probe +', selectN: 'Atur probe −', clearProbe: 'Lepas probe',
    positive: 'Positif', negative: 'Negatif', groundRef: 'Ground (0 V)', noProbe: 'Pilih titik untuk probe +.', indeterminate: 'Tak dapat ditentukan',
    groundWarning: 'Tambahkan simbol ground untuk mengukur tegangan absolut simpul.', floating: '{count} simpul mengambang belum memiliki tegangan terhadap ground.',
    short: '{id} korslet. Lepas sambungan langsung di antara terminalnya.', conflict: '{id} bertentangan dengan sumber tegangan ideal lain pada rangkaian ini.',
    redundant: '{id} berbagi batasan tegangan. Arus tiap baterai yang terlibat tak dapat ditentukan.', singular: 'Solver tidak dapat menentukan nilai pada sebagian rangkaian ini.',
    nonconvergent: 'Model semikonduktor belum menemukan solusi yang stabil. Periksa kabel dan resistor penggerak.', overcurrent: 'Arus pada {id} melebihi rentang model. Tambahkan resistor seri atau naikkan nilainya.',
    'capacitor-conflict': 'Sambungan akan memaksa tegangan {id} berubah seketika. Buka jalurnya atau tambahkan resistor seri.',
    'inductor-open': 'Arus masih mengalir pada {id}. Pulihkan lintasan arus kumparan, misalnya dengan memasang dioda flyback.',
    'gate-floating': 'Hubungkan gate {id} ke tegangan yang terdefinisi terhadap Source.',
    'ic-supply': 'Hubungkan kedua pin suplai {id} dalam rentang tegangan model.',
    'ic-input': 'Masukan atau referensi pada {id} belum terdefinisi.',
    'ic-unstable': 'Umpan balik atau rangkaian pada {id} belum mencapai keadaan stabil dalam model ini.',
    'ic-output-conflict': 'Arus keluaran {id} melebihi 100 mA. Periksa konflik keluaran atau naikkan resistansi beban.',
    'timer-unstable': 'Latch 555 pada {id} belum mencapai keadaan stabil dengan sambungan ini.',
    'timer-rate': '555 pada {id} berpindah terlalu cepat untuk jendela simulasi. Naikkan nilai resistor atau kapasitor pewaktu.',
    simulationError: 'Rangkaian tidak dapat dihitung. Periksa model dan sambungannya.', invalidResistance: 'Masukkan resistansi antara 1 Ω dan 10 MΩ.',
    pan: 'Geser kanvas', zoomIn: 'Perbesar', zoomOut: 'Perkecil', fit: 'Paskan rangkaian', showCurrent: 'Tampilkan arus cabang', junction: 'Titik sambung', pin: 'Terminal',
    pinp: '+', pinn: '−', pina: 'A', pinb: 'B', ping: '0 V', saved: 'Rangkaian tersimpan di perangkat ini.',
    saveTitle: 'Simpan rangkaian lokal', circuitName: 'Nama rangkaian', openTitle: 'Buka rangkaian', noSaved: 'Belum ada rangkaian tersimpan di browser ini.',
    rename: 'Ganti nama', close: 'Tutup', export: 'Ekspor JSON', import: 'Impor JSON', jsonText: 'Tempel JSON rangkaian', chooseFile: 'Pilih file JSON lokal',
    loadJson: 'Muat JSON', download: 'Unduh JSON', jsonValue: 'JSON rangkaian', invalidJson: 'Data ini bukan rangkaian ECSchema yang valid (JSON versi 1–10).', storageError: 'Penyimpanan browser tidak tersedia atau penuh.',
    'zener-power': 'Daya pada {id} melebihi batas model Zener 0,5 W. Periksa resistor seri dan suplai.',
    loaded: 'Rangkaian dibuka.', renamed: 'Nama rangkaian tersimpan diubah.', deleted: 'Rangkaian tersimpan dihapus.', unset: 'Belum dipilih', untitled: 'Rangkaian tanpa nama',
    signHelp: 'Tegangan pada multimeter adalah tegangan probe merah dikurangi COM. Daya baterai negatif berarti baterai memasok daya.',
    currentHelp: 'Arus kabel dapat tak tentu jika tersedia lebih dari satu jalur arus ideal.',
    zoomNote: 'Ketuk dua terminal untuk menyambungkan. Ketuk kabel untuk memilih.', noValues: 'Pembacaan muncul saat simulasi berjalan.',
    choiceSave: 'Simpan perubahan', titleExamples: 'Berlatih dengan contoh rangkaian', pick: 'Muat contoh', lab: 'Lab Virtual', home: 'Beranda'
  }
};

export const transistorStrings = {
  id: { controls: 'Kontrol rangkaian transistor', trigger: 'Pemicu awal', hold: 'Tahan pemicu', releaseTrigger: 'Lepas pemicu',
    latch: 'Latch satu bit', set: 'Set', reset: 'Reset latch', release: 'Lepas', logic: 'Masukan logika',
    loadPath: 'Jalur beban', direct: 'Langsung', buffer: 'Lewat buffer', source: 'Tegangan catu DC', zener: 'Tegangan nominal Zener',
    invalidDC: 'Masukkan tegangan antara 0,1 V dan 24 V.', invalidZener: 'Masukkan tegangan antara 2,4 V dan 18 V.',
    zenerModel: 'Nilai nominal ditetapkan pada arus balik 5 mA. Resistansi dinamis model 10 Ω dan batas daya 0,5 W.',
    thresholds: 'Masukan CH2 saat keluaran CH1 melintasi level', rising: 'Tepi naik', falling: 'Tepi turun', hysteresis: 'Lebar histeresis' },
  en: { controls: 'Transistor circuit controls', trigger: 'Startup trigger', hold: 'Hold trigger', releaseTrigger: 'Release trigger',
    latch: 'One-bit latch', set: 'Set', reset: 'Reset latch', release: 'Release', logic: 'Logic inputs',
    loadPath: 'Load path', direct: 'Direct', buffer: 'Through buffer', source: 'DC supply voltage', zener: 'Nominal Zener voltage',
    invalidDC: 'Enter a voltage from 0.1 V to 24 V.', invalidZener: 'Enter a voltage from 2.4 V to 18 V.',
    zenerModel: 'The nominal voltage is defined at 5 mA reverse current. The model uses 10 Ω dynamic resistance and a 0.5 W power limit.',
    thresholds: 'CH2 input when the CH1 output crosses the level', rising: 'Rising edge', falling: 'Falling edge', hysteresis: 'Hysteresis width' }
};

export const sketchStrings = {
  en: {
    editor: 'Sketch editor', board: 'Target board', code: 'Arduino sketch', apply: 'Apply sketch', edit: 'Edit sketch',
    serial: 'Serial Monitor', clear: 'Clear serial', noSerial: 'Serial output appears here.', supply: 'Virtual USB power',
    on: 'Powered', off: 'Power off', open: 'Enable button', press: 'Press', release: 'Release', setup: 'Sketch applied',
    pending: 'Apply changes to run and save this sketch.', status: 'Sketch stopped', line: 'Line', jump: 'Go to line', limit: 'Up to four boards can run in one circuit.',
    help: 'Supported Arduino API', reference: 'Arduino language reference', espReference: 'ESP32 pin reference', output: 'Pin voltage',
    api: 'Use setup(), loop(), variables, helper functions, if/else, and while. GPIO uses pinMode(), digitalRead(), and digitalWrite(). Timing uses millis() and delay(). ADC and 8-bit PWM use analogRead() and analogWrite(). Library imports and features outside this subset produce a diagnostic.',
    model: 'Virtual USB powers the board. GPIO outputs use 25 Ω series resistance. Uno uses 5 V logic and a 10-bit ADC. ESP32 uses 3.3 V logic and a 12-bit ADC modeled with a 3.1 V full scale. After loop() returns, it runs again 5 ms later on the simulation clock. Pin and ADC readings use an idealized model.',
    errors: { size: 'The sketch exceeds the model size or nesting limit.', syntax: 'Check the syntax near this token.', entry: 'Define a function without parameters.',
      unsupported: 'This function is outside the supported API.', arguments: 'Check the arguments for this function.', variable: 'Check this variable or constant.',
      number: 'The calculation does not produce a finite number.', budget: 'The sketch exceeded the execution limit. Check your loop or recursion.',
      pin: 'This pin or pin mode is unsupported.', floating: 'Connect this input to a defined voltage.', voltage: 'This voltage is outside the board range.',
      threshold: 'Input voltage is between LOW and HIGH.' }
  },
  id: {
    editor: 'Editor sketch', board: 'Board tujuan', code: 'Sketch Arduino', apply: 'Terapkan sketch', edit: 'Edit sketch',
    serial: 'Serial Monitor', clear: 'Bersihkan serial', noSerial: 'Keluaran serial muncul di sini.', supply: 'Suplai USB virtual',
    on: 'Suplai aktif', off: 'Suplai mati', open: 'Tombol izin', press: 'Tekan', release: 'Lepas', setup: 'Sketch diterapkan',
    pending: 'Terapkan perubahan untuk menjalankan dan menyimpan sketch ini.', status: 'Sketch berhenti', line: 'Baris', jump: 'Ke baris', limit: 'Satu rangkaian mendukung hingga empat board.',
    help: 'API Arduino yang didukung', reference: 'Referensi bahasa Arduino', espReference: 'Referensi pin ESP32', output: 'Tegangan pin',
    api: 'Gunakan setup(), loop(), variabel, fungsi bantuan, if/else, dan while. GPIO memakai pinMode(), digitalRead(), dan digitalWrite(). Waktu memakai millis() dan delay(). ADC dan PWM 8 bit memakai analogRead() dan analogWrite(). Impor pustaka dan fitur di luar cakupan ini menampilkan diagnostik.',
    model: 'Board mendapat suplai dari USB virtual. Resistansi seri keluaran GPIO 25 Ω. Uno memakai logika 5 V dan ADC 10 bit. ESP32 memakai logika 3,3 V dan ADC 12 bit dengan skala penuh model 3,1 V. Setelah loop() selesai, pemanggilan berikutnya dijadwalkan 5 ms kemudian pada jam simulasi. Pembacaan pin dan ADC memakai model ideal.',
    errors: { size: 'Sketch melebihi batas panjang kode atau kedalaman struktur.', syntax: 'Periksa sintaks di sekitar token ini.', entry: 'Definisikan fungsi tanpa parameter.',
      unsupported: 'Fungsi ini berada di luar API yang didukung.', arguments: 'Periksa argumen fungsi ini.', variable: 'Periksa variabel atau konstanta ini.',
      number: 'Perhitungan tidak menghasilkan angka berhingga.', budget: 'Sketch melebihi batas eksekusi. Periksa loop atau rekursi.',
      pin: 'Pin atau mode pin ini di luar cakupan.', floating: 'Sambungkan masukan ini ke tegangan yang terdefinisi.', voltage: 'Tegangan ini di luar rentang board.',
      threshold: 'Tegangan masukan berada di antara LOW dan HIGH.' }
  }
};

export const meterStrings = {
  en: {
    title: 'Multimeter', mode: 'Measurement mode', redPort: 'Red probe port', com: 'Black probe in COM',
    modes: { voltage: 'DC voltage', current: 'DC current', resistance: 'Resistance', continuity: 'Continuity', diode: 'Diode test' },
    red: 'Red probe', black: 'Black probe', placeRed: 'Place red probe', placeBlack: 'Place black probe',
    removeRed: 'Disconnect red probe', removeBlack: 'Disconnect black probe', redMark: 'R',
    picking: lead => `Tap a terminal or junction for the ${lead} probe.`,
    active: lead => `${lead === 'red' ? 'Red' : 'Black'} probe active`,
    attachment: (count, mode) => `${mode} · ${count}/2 probes`, reading: 'Multimeter reading',
    sound: 'Buzzer', soundError: 'Audio is unavailable. Use the continuity indicator.',
    branch: 'Meter connected as a branch', practice: 'Multimeter practice',
    practiceLink: 'View exercises', load: 'Load exercise', practiceIntro: 'Load a circuit, start the simulation, and place the probes as described.',
    help: {
      voltage: 'Measure across two points in parallel.', current: 'Break the path and insert the meter in series.',
      resistance: 'Disconnect the supply before placing the probes.', continuity: 'Disconnect the supply. A path of 50 Ω or less has continuity.',
      diode: 'Disconnect power and lift one leg to test a single diode. Use V/Ω and measure in both directions. This meter applies 1 mA up to 3 V.'
    },
    status: {
      paused: 'Start the simulation to read the meter.', 'missing-probes': 'Connect both probes.',
      'wrong-port': 'Move the red probe to {port}.', indeterminate: 'Reading cannot be determined.',
      short: 'Short circuit. Disconnect a probe from the source.', conflict: 'Conflicting ideal voltage sources.',
      powered: 'Disconnect the power supply before measuring.', open: 'Open path.', openContinuity: 'No continuity · open path.',
      openDiode: 'No conduction within the diode test range in this direction.', nonlinear: 'Use Diode test for a junction, or isolate the resistor you want to measure.', overcurrent: 'The semiconductor current is outside the model range.',
      charged: 'The capacitor still holds voltage. Discharge it first.', reactive: 'Isolate the part from capacitors and inductors for this measurement.',
      'inductor-open': 'Restore a return path for the coil current.', 'energized-inductor': 'Wait for the coil current to fall to zero.',
      singular: 'Reading cannot be determined.', nonconvergent: 'The circuit model has no stable solution.',
      'ic-unstable': 'The integrated circuit has no stable state.', 'ic-output-conflict': 'The output exceeds the model current range.',
      'capacitor-conflict': 'This connection would change capacitor voltage instantly. Open the path or add a resistor in series.',
      connected: 'Continuity detected.', disconnected: 'No continuity.'
    }
  },
  id: {
    title: 'Multimeter', mode: 'Mode pengukuran', redPort: 'Port probe merah', com: 'Probe hitam di COM',
    modes: { voltage: 'Tegangan DC', current: 'Arus DC', resistance: 'Resistansi', continuity: 'Kontinuitas', diode: 'Uji Dioda' },
    red: 'Probe merah', black: 'Probe hitam', placeRed: 'Pasang probe merah', placeBlack: 'Pasang probe hitam',
    removeRed: 'Lepas probe merah', removeBlack: 'Lepas probe hitam', redMark: 'M',
    picking: lead => `Ketuk terminal atau titik sambung untuk probe ${lead === 'red' ? 'merah' : 'hitam'}.`,
    active: lead => `Probe ${lead === 'red' ? 'merah' : 'hitam'} aktif`,
    attachment: (count, mode) => `${mode} · ${count}/2 probe`, reading: 'Pembacaan multimeter',
    sound: 'Buzzer', soundError: 'Audio tidak tersedia. Gunakan indikator kontinuitas.',
    branch: 'Multimeter terhubung sebagai cabang', practice: 'Latihan multimeter',
    practiceLink: 'Lihat latihan', load: 'Muat latihan', practiceIntro: 'Muat rangkaian, jalankan simulasi, lalu pasang probe sesuai langkah latihan.',
    help: {
      voltage: 'Ukur di antara dua titik secara paralel.', current: 'Putus jalur dan pasang multimeter secara seri.',
      resistance: 'Putuskan suplai sebelum memasang probe.', continuity: 'Putuskan suplai. Kontinuitas terdeteksi pada jalur dengan resistansi hingga 50 Ω.',
      diode: 'Putuskan suplai dan lepas satu kaki untuk menguji satu dioda. Gunakan V/Ω dan ukur kedua arah. Multimeter memberi arus uji 1 mA hingga batas 3 V.'
    },
    status: {
      paused: 'Jalankan simulasi untuk melihat pembacaan.', 'missing-probes': 'Pasang kedua probe.',
      'wrong-port': 'Pindahkan probe merah ke {port}.', indeterminate: 'Pembacaan tak dapat ditentukan.',
      short: 'Terjadi korslet. Lepas salah satu probe dari sumber.', conflict: 'Ada konflik antarsumber tegangan ideal.',
      powered: 'Putuskan suplai daya sebelum mengukur.', open: 'Jalur terbuka.', openContinuity: 'Tidak tersambung · jalur terbuka.',
      openDiode: 'Tidak menghantar dalam rentang uji dioda pada arah ini.', nonlinear: 'Pakai Uji Dioda untuk sambungan semikonduktor, atau isolasi resistor yang ingin diukur.', overcurrent: 'Arus semikonduktor di luar rentang model.',
      charged: 'Kapasitor masih bertegangan. Kosongkan dulu.', reactive: 'Pisahkan komponen dari kapasitor dan induktor untuk pengukuran ini.',
      'inductor-open': 'Pulihkan lintasan arus untuk kumparan.', 'energized-inductor': 'Tunggu hingga arus kumparan turun ke nol.',
      singular: 'Pembacaan tak dapat ditentukan.', nonconvergent: 'Model rangkaian belum menemukan solusi stabil.',
      'ic-unstable': 'Rangkaian terpadu belum mencapai keadaan stabil.', 'ic-output-conflict': 'Arus keluaran di luar rentang model.',
      'capacitor-conflict': 'Sambungan akan mengubah tegangan kapasitor seketika. Buka jalurnya atau tambahkan resistor seri.',
      connected: 'Tersambung.', disconnected: 'Tidak tersambung.'
    }
  }
};

export const transientStrings = {
  en: {
    controls: 'Transient simulation', pause: 'Pause', paused: 'Paused', step: 'Step', reset: 'Reset to 0 V',
    time: 'Simulation time', charge: 'Charge', discharge: 'Discharge', switchPosition: 'Switch position',
    heading: 'Capacitor traces', component: 'Capacitor', capacitance: 'Capacitance (µF)',
    invalidCapacitance: 'Enter a capacitance from 1 pF to 100,000 µF.',
    voltage: 'Capacitor voltage (V)', current: 'Capacitor current (mA)', seconds: 'Time (s)',
    pausedHint: 'Run or step to advance time. You can change the switch while paused.'
  },
  id: {
    controls: 'Simulasi transien', pause: 'Jeda', paused: 'Dijeda', step: 'Langkah', reset: 'Ulang dari 0 V',
    time: 'Waktu simulasi', charge: 'Isi', discharge: 'Kosongkan', switchPosition: 'Posisi sakelar',
    heading: 'Grafik kapasitor', component: 'Kapasitor', capacitance: 'Kapasitansi (µF)',
    invalidCapacitance: 'Masukkan kapasitansi antara 1 pF dan 100.000 µF.',
    voltage: 'Tegangan kapasitor (V)', current: 'Arus kapasitor (mA)', seconds: 'Waktu (s)',
    pausedHint: 'Pilih Jalankan atau Langkah untuk memajukan waktu. Sakelar bisa dipindah saat dijeda.'
  }
};

export const magneticStrings = {
  en: {
    pins: { mosfet: { g: 'G (gate)', d: 'D (drain)', s: 'S (source)' },
      relay: { a: 'A (coil)', b: 'B (coil)', com: 'COM (common)', no: 'NO (normally open)', nc: 'NC (normally closed)' } },
    gateControls: 'Gate drive', gateOn: 'Enable gate', gateOff: 'Disable gate', gateVoltage: 'Gate–source voltage',
    drainVoltage: 'Drain–source voltage', drainCurrent: 'Drain current', coilCurrent: 'Coil current', coilVoltage: 'Coil voltage',
    contact: 'Contact position', contactCurrent: 'Contact current', pickupTime: 'Pickup time', dropoutTime: 'Release time',
    henries: 'Inductance', coilOhms: 'Coil resistance', pickup: 'Pickup current', dropout: 'Release current',
    inductanceUnit: 'Inductance unit', invalidCoil: 'Enter a release current below the pickup current.',
    model: 'Channel threshold {threshold} · on resistance {resistance}',
    regions: { 'channel-on': 'Channel conducting', cutoff: 'Channel off', 'body-diode': 'Body diode conducting', 'gate-floating': 'Gate voltage undefined' },
    heading: 'Inductor and coil traces', component: 'Reactive component', voltage: 'Winding voltage (V)', current: 'Winding current (mA)'
  },
  id: {
    pins: { mosfet: { g: 'G (Gate)', d: 'D (Drain)', s: 'S (Source)' },
      relay: { a: 'A (kumparan)', b: 'B (kumparan)', com: 'COM (umum)', no: 'NO (normal terbuka)', nc: 'NC (normal tertutup)' } },
    gateControls: 'Pengendali gate', gateOn: 'Aktifkan gate', gateOff: 'Matikan gate', gateVoltage: 'Tegangan Gate–Source',
    drainVoltage: 'Tegangan Drain–Source', drainCurrent: 'Arus Drain', coilCurrent: 'Arus kumparan', coilVoltage: 'Tegangan kumparan',
    contact: 'Posisi kontak', contactCurrent: 'Arus kontak', pickupTime: 'Waktu tarik', dropoutTime: 'Waktu lepas',
    henries: 'Induktansi', coilOhms: 'Resistansi kumparan', pickup: 'Arus tarik', dropout: 'Arus lepas',
    inductanceUnit: 'Satuan induktansi', invalidCoil: 'Masukkan arus lepas yang lebih kecil daripada arus tarik.',
    model: 'Ambang kanal {threshold} · hambatan aktif {resistance}',
    regions: { 'channel-on': 'Kanal menghantar', cutoff: 'Kanal mati', 'body-diode': 'Dioda body menghantar', 'gate-floating': 'Tegangan gate tak terdefinisi' },
    heading: 'Grafik induktor dan kumparan', component: 'Komponen reaktif', voltage: 'Tegangan kumparan (V)', current: 'Arus kumparan (mA)'
  }
};

export const scopeStrings = {
  id: {
    workspace: 'Tampilan pengukuran', schematic: 'Skema', splitter: 'Tinggi skema dan osiloskop',
    focus: 'Fokus Osiloskop', backToSchematic: 'Kembali ke skema', details: 'Pengaturan lanjut dan hasil', channelReadings: 'Pembacaan kanal',
    constant: 'Tegangan konstan pada jendela ini.',
    highWidth: 'Lebar HIGH', dutyCycle: 'Duty cycle', singlePulse: 'Satu pulsa terukur.',
    title: 'Osiloskop', reference: 'Referensi', waveform: 'Bentuk gelombang', sine: 'Sinus', square: 'Kotak', triangle: 'Segitiga',
    frequency: 'Frekuensi', amplitude: 'Amplitudo (Vpp)', offset: 'Offset (V)', duty: 'Duty cycle (%)',
    trigger: 'Sumber trigger', level: 'Level (V)', edge: 'Tepi trigger', rising: 'Naik', falling: 'Turun',
    period: 'Periode', cursors: 'Kursor waktu', timing: 'Pengaturan osiloskop', reset: 'Ulang dari waktu 0',
    attach: 'Pasang', detach: 'Lepas', picking: 'Ketuk terminal atau titik sambung untuk probe osiloskop.',
    locked: 'Trigger terkunci', waiting: 'Menunggu trigger · tampilan berjalan', held: 'Menunggu trigger · rekaman terakhir',
    fault: 'Solver terhenti · rekaman valid terakhir',
    probeMissing: 'Pasang probe kanal dan referensi.', undefined: 'Tegangan terhadap referensi tak tentu.', insufficient: 'Data siklus belum cukup.',
    timeOrigin: 'Waktu terhadap trigger', timeLabels: 'Waktu simulasi', clipping: 'Kurva melewati skala. Besarkan Volt/div.'
  },
  en: {
    workspace: 'Measurement view', schematic: 'Schematic', splitter: 'Schematic and oscilloscope height',
    focus: 'Focus Oscilloscope', backToSchematic: 'Back to schematic', details: 'Advanced settings and readings', channelReadings: 'Channel readings',
    constant: 'Voltage is constant in this window.',
    highWidth: 'HIGH width', dutyCycle: 'Duty cycle', singlePulse: 'One pulse measured.',
    title: 'Oscilloscope', reference: 'Reference', waveform: 'Waveform', sine: 'Sine', square: 'Square', triangle: 'Triangle',
    frequency: 'Frequency', amplitude: 'Amplitude (Vpp)', offset: 'Offset (V)', duty: 'Duty cycle (%)',
    trigger: 'Trigger source', level: 'Level (V)', edge: 'Trigger edge', rising: 'Rising', falling: 'Falling',
    period: 'Period', cursors: 'Time cursors', timing: 'Oscilloscope settings', reset: 'Reset to time 0',
    attach: 'Place', detach: 'Disconnect', picking: 'Tap a terminal or junction for the scope probe.',
    locked: 'Trigger locked', waiting: 'Waiting for trigger · live trace', held: 'Waiting for trigger · last capture',
    fault: 'Solver paused · last valid trace',
    probeMissing: 'Connect a channel and reference probe.', undefined: 'Voltage relative to reference is undefined.', insufficient: 'Not enough cycle data.',
    timeOrigin: 'Time relative to trigger', timeLabels: 'Simulation time', clipping: 'Trace exceeds scale. Increase Volt/div.'
  }
};

export const powerStrings = {
  id: {
    vin: 'Tegangan masuk', vout: 'Tegangan keluar', current: 'Arus keluar', loss: 'Rugi daya', status: 'Kondisi regulator',
    states: { regulation: 'Regulasi', dropout: 'Dropout', 'current-limit': 'Pembatas arus', 'low-input': 'Masukan rendah',
      unpowered: 'Suplai tak valid', 'reverse-blocked': 'Arus balik diblokir', 'undefined-input': 'Tak terdefinisi' },
    model: 'Model 12 V · headroom 2 V · batas 100 mA', instantaneous: 'DMM menampilkan tegangan sesaat.',
    timing: 'Riak pada siklus stabil', related: 'Contoh terkait'
  },
  en: {
    vin: 'Input voltage', vout: 'Output voltage', current: 'Output current', loss: 'Power loss', status: 'Regulator state',
    states: { regulation: 'Regulation', dropout: 'Dropout', 'current-limit': 'Current limit', 'low-input': 'Low input',
      unpowered: 'Invalid supply', 'reverse-blocked': 'Reverse current blocked', 'undefined-input': 'Undefined' },
    model: '12 V model · 2 V headroom · 100 mA limit', instantaneous: 'The DMM shows the instantaneous voltage.',
    timing: 'Steady-state ripple', related: 'Related examples'
  }
};

export const icStrings = {
  id: {
    controls: 'Kontrol latihan IC', enable: 'Sakelar izin', permit: 'Aktifkan izin', inhibit: 'Matikan izin',
    trigger: 'Pemicu', fire: 'Picu', release: 'Lepas pemicu', inputA: 'Masukan A', inputB: 'Masukan B',
    voltage: 'Tegangan keluaran', current: 'Arus keluaran', supply: 'Tegangan suplai', output: 'Keluaran',
    positive: 'Masukan non-inverting (+)', negative: 'Masukan inverting (−)',
    threshold: 'Tegangan pewaktu', control: 'Referensi CTRL', reset: 'Tegangan RESET',
    timing: 'Waktu pulsa', value: 'Nilai',
    states: { 'output-high': 'HIGH', 'output-low': 'LOW', 'reset-low': 'LOW (reset)', linear: 'Linear', unpowered: 'Periksa suplai', 'undefined-input': 'Tak terdefinisi' }
  },
  en: {
    controls: 'IC exercise controls', enable: 'Enable switch', permit: 'Enable LED', inhibit: 'Disable LED',
    trigger: 'Trigger input', fire: 'Trigger', release: 'Release trigger', inputA: 'Input A', inputB: 'Input B',
    voltage: 'Output voltage', current: 'Output current', supply: 'Supply voltage', output: 'Output',
    positive: 'Non-inverting input (+)', negative: 'Inverting input (−)',
    threshold: 'Timing voltage', control: 'CTRL reference', reset: 'RESET voltage',
    timing: 'Pulse timing', value: 'Value',
    states: { 'output-high': 'HIGH', 'output-low': 'LOW', 'reset-low': 'LOW (reset)', linear: 'Linear', unpowered: 'Check supply', 'undefined-input': 'Undefined' }
  }
};
export const workspaceStrings = {
  en: { panels: 'Workspace panels', controls: 'Controls', instruments: 'Instruments', practice: 'Practice', guide: 'Instructions', detail: 'Details', fullscreen: 'Full screen', exitFullscreen: 'Exit full screen', results: 'Simulation results', back: 'Back to canvas' },
  id: { panels: 'Panel ruang kerja', controls: 'Kontrol', instruments: 'Alat ukur', practice: 'Latihan', guide: 'Petunjuk', detail: 'Detail', fullscreen: 'Layar penuh', exitFullscreen: 'Keluar layar penuh', results: 'Hasil simulasi', back: 'Kembali ke kanvas' }
};

export const labExperience = {
  en: {
    chooseStart: 'Start a circuit', tryOhm: 'Try Ohm’s Law', parts: 'Parts', tools: 'Measure',
    resume: 'Resume draft', draftSaved: 'Draft saved on this device', draftError: 'Draft could not be saved on this device.',
    switchTitle: 'Switch circuits?', switchHint: 'Save your current circuit first or continue with the other circuit.',
    stay: 'Keep editing', saveFirst: 'Save & switch', discard: 'Switch without saving',
    findParts: 'Find a component', findExamples: 'Find a circuit example', noParts: 'No matching components.',
    noExamples: 'No matching examples.', family: 'Circuit type', all: 'All types',
    dc: 'DC & components', transient: 'Transient', scope: 'Oscilloscope', micro: 'Microcontrollers',
    measure: 'Measure it yourself', pair: 'Place both probes', cancelTool: 'Cancel tool',
    chooseTerminal: 'Which terminal?', viewScope: 'View graph', expandScope: 'Expand graph',
    firstPart: 'Choose a component to place on the grid.', firstWire: 'Choose Wire or tap a terminal to start a connection.'
  },
  id: {
    chooseStart: 'Mulai rangkaian', tryOhm: 'Coba Hukum Ohm', parts: 'Komponen', tools: 'Alat ukur',
    resume: 'Lanjutkan draf', draftSaved: 'Draf tersimpan di perangkat ini', draftError: 'Draf gagal disimpan di perangkat ini.',
    switchTitle: 'Ganti rangkaian?', switchHint: 'Simpan rangkaian saat ini atau lanjutkan ke rangkaian lain.',
    stay: 'Lanjut mengedit', saveFirst: 'Simpan & ganti', discard: 'Ganti tanpa menyimpan',
    findParts: 'Cari komponen', findExamples: 'Cari contoh rangkaian', noParts: 'Komponen tidak ditemukan.',
    noExamples: 'Contoh tidak ditemukan.', family: 'Jenis rangkaian', all: 'Semua jenis',
    dc: 'DC & komponen', transient: 'Transien', scope: 'Osiloskop', micro: 'Mikrokontroler',
    measure: 'Ukur sendiri', pair: 'Pasang kedua probe', cancelTool: 'Batalkan alat',
    chooseTerminal: 'Pilih terminal', viewScope: 'Lihat grafik', expandScope: 'Perbesar grafik',
    firstPart: 'Pilih komponen untuk ditaruh di kisi.', firstWire: 'Pilih Kabel atau ketuk terminal untuk mulai menyambung.'
  }
};

