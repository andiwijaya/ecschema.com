export const solarStrings = {
  id: {
    panel: 'Panel surya', charger: 'Pengendali pengisian', battery: 'Baterai isi ulang', title: 'Pengisian baterai surya',
    irradiance: 'Cahaya (W/m²)', socInitial: 'Isi awal (%)', speed: 'Kecepatan simulasi', load: 'Beban', reset: 'Atur ulang',
    lightLevels: ['Gelap', 'Redup', 'Terang'], apply: 'Terapkan', results: 'Hasil pengisian', guide: 'Baca artikel praktikum',
    initialHint: 'Atur ulang untuk mengubah isi awal. File menyimpan konfigurasi dan memulai ulang simulasi saat dibuka.',
    soc: 'Isi baterai', time: 'Waktu simulasi', panelVoltage: 'Tegangan panel', voltage: 'Tegangan baterai',
    panelCurrent: 'Arus panel', outputCurrent: 'Arus charger', batteryCurrent: 'Arus bersih baterai', loadCurrent: 'Arus beban',
    inputPower: 'Daya dari panel', outputPower: 'Daya keluar charger', chargeHistory: 'Riwayat pengisian',
    statuses: { cc: 'Mengisi · arus konstan (CC)', cv: 'Mengisi · tegangan konstan (CV)', full: 'Penuh · pengisian berhenti',
      light: 'Cahaya kurang', limited: 'Daya panel terbatas', 'output-limit': 'Arus keluaran dibatasi',
      assisted: 'Daya panel terbatas · baterai membantu beban', depleted: 'Dijeda · isi baterai di batas 10%', invalid: 'Periksa sambungan pada skema' },
    events: { cv: 'Mulai CV', full: 'Penuh', recharge: 'Mulai isi ulang' },
    diagnostics: { 'solar-incomplete': 'Pasang satu panel surya, pengendali pengisian, dan baterai isi ulang.',
      'solar-topology': 'Contoh ini mendukung satu cabang resistor dan sakelar pada keluaran charger.',
      'solar-short': 'Hubung singkat pada jalur panel atau baterai. Periksa kabel dan probe arus.',
      'solar-polarity': 'Polaritas terbalik. Sambungkan kutub positif ke terminal IN+ atau BAT+ dan kutub negatif ke ground.',
      'solar-open': 'Jalur panel, baterai, atau beban terputus. Periksa kabel dan titik sambung.' }
  },
  en: {
    panel: 'Solar panel', charger: 'Charge controller', battery: 'Rechargeable battery', title: 'Solar battery charging',
    irradiance: 'Irradiance (W/m²)', socInitial: 'Initial charge (%)', speed: 'Simulation speed', load: 'Load', reset: 'Reset',
    lightLevels: ['Dark', 'Dim', 'Bright'], apply: 'Apply', results: 'Charging results', guide: 'Read the circuit tutorial',
    initialHint: 'Reset to change the initial charge. Files store the configuration and restart the simulation when reopened.',
    soc: 'Battery charge', time: 'Simulated time', panelVoltage: 'Panel voltage', voltage: 'Battery voltage',
    panelCurrent: 'Panel current', outputCurrent: 'Charger current', batteryCurrent: 'Net battery current', loadCurrent: 'Load current',
    inputPower: 'Panel power', outputPower: 'Charger output power', chargeHistory: 'Charging history',
    statuses: { cc: 'Charging · constant current (CC)', cv: 'Charging · constant voltage (CV)', full: 'Full · charging stopped',
      light: 'Insufficient light', limited: 'Solar power limited', 'output-limit': 'Output current limited',
      assisted: 'Solar power limited · battery supports the load', depleted: 'Paused · charge reached the 10% limit', invalid: 'Check the schematic connections' },
    events: { cv: 'CV begins', full: 'Full', recharge: 'Charging resumes' },
    diagnostics: { 'solar-incomplete': 'Connect one solar panel, one charge controller, and one rechargeable battery.',
      'solar-topology': 'This example supports one resistor-and-switch branch on the charger output.',
      'solar-short': 'The panel or battery terminals are shorted. Check the wires and current probes.',
      'solar-polarity': 'Polarity is reversed. Connect the positive terminal to IN+ or BAT+ and the negative terminal to ground.',
      'solar-open': 'The panel, battery, or load path is open. Check the wires and junctions.' }
  }
};
