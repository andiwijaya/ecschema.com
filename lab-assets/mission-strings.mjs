export const missionStrings = {
  id: {
    title: 'Misi troubleshooting', intro: 'Gunakan multimeter untuk mencari penyebab gangguan, lalu perbaiki dan uji rangkaiannya.', freeLab: 'Ke lab bebas',
    catalog: 'Pilih misi', start: 'Mulai misi', resume: 'Lanjutkan misi', completed: 'Selesai', catalogBack: 'Daftar misi',
    stages: ['Ukur dan diagnosis', 'Perbaiki dan verifikasi', 'Misi selesai'], symptom: 'Gejala', healthy: 'Kondisi sehat', hint: 'Lihat petunjuk', restart: 'Ulangi misi', newCase: 'Kasus baru',
    disconnect: 'Putus suplai', reconnect: 'Sambung suplai', breakFeed: 'Buka jalur arus', closeFeed: 'Tutup jalur arus',
    openSwitch: 'Buka S1', closeSwitch: 'Tutup S1', powerOn: 'Suplai tersambung', powerOff: 'Suplai dilepas',
    feedOpen: 'Jalur arus terbuka', feedClosed: 'Jalur arus tertutup', switchOpen: 'S1 diperintahkan terbuka', switchClosed: 'S1 diperintahkan tertutup',
    feedHint: 'Untuk arus total, sambungkan suplai, buka jalur arus, lalu pasang DMM mode Arus DC dengan port A/mA di pojok kiri atas dan terminal A R1.',
    boardHelp: 'Pilih probe dari multimeter, lalu ketuk terminal atau titik sambung.', readingSaved: 'Pembacaan {number} dicatat.',
    evidence: 'Bukti pengukuran', record: 'Catat pembacaan', emptyEvidence: 'Catat hasil dari multimeter untuk dipakai sebagai bukti.', investigate: 'Kembali ke multimeter',
    chooseEvidence: 'Centang pembacaan yang mendukung diagnosis.', component: 'Komponen', fault: 'Jenis kerusakan', select: 'Pilih', diagnose: 'Ajukan diagnosis',
    repair: 'Perbaikan', replacement: 'Komponen pengganti', replace: 'Ganti komponen', verify: 'Uji hasil perbaikan', review: 'Hasil misi', diagnosis: 'Diagnosis',
    before: 'Sebelum', after: 'Sesudah', quantity: 'Pengukuran', repairReady: 'Sambungkan suplai dan tutup jalur arus sebelum menguji. Lepas salah satu probe jika DMM masih terpasang sebagai amperemeter.',
    partLabel: 'Komponen terpilih', partHint: 'Pilih komponen untuk melihat nilai nominal. Gunakan multimeter untuk melihat hasil aktual.',
    storageWarning: 'Progres belum tersimpan karena penyimpanan browser tidak tersedia.',
    kinds: { 'resistor-open': 'Resistor putus', 'resistor-short': 'Resistor korslet', 'resistor-drift': 'Nilai resistor melenceng', 'switch-open': 'Sakelar macet terbuka' },
    metrics: { total: 'Arus total', r1: 'Tegangan R1', r2: 'Tegangan R2', midpoint: 'Tegangan titik tengah', openCurrent: 'Arus saat S1 terbuka', r1Ohms: 'Resistansi R1' },
    notices: {
      pickDiagnosis: 'Pilih komponen dan jenis kerusakan.', moreEvidence: 'Bukti ini belum membedakan penyebab. Pilih hasil ukur lain atau lihat petunjuk.',
      wrongDiagnosis: 'Diagnosis belum sesuai dengan bukti. Bandingkan kondisi yang Anda ukur dengan dugaan Anda.', diagnosed: 'Diagnosis didukung oleh bukti. Lanjutkan dengan penggantian komponen.',
      wrongRepair: 'Komponen ini belum mengatasi gangguan. Periksa kembali diagnosis Anda.', replaced: 'Komponen diganti. Pulihkan sambungan pengujian, lalu uji hasilnya.',
      repairFirst: 'Selesaikan penggantian komponen sebelum menguji hasilnya.', restoreSetup: 'Pulihkan suplai dan jalur arus. Lepas salah satu probe amperemeter bila masih terpasang.',
      verificationFailed: 'Hasil pengujian belum memenuhi kondisi sehat.', complete: 'Hasil ukur kembali ke kondisi sehat.'
    }
  },
  en: {
    title: 'Troubleshooting missions', intro: 'Use a multimeter to diagnose a fault, then repair and test the circuit.', freeLab: 'Open free lab',
    catalog: 'Choose a mission', start: 'Start mission', resume: 'Resume mission', completed: 'Completed', catalogBack: 'Mission list',
    stages: ['Measure and diagnose', 'Repair and verify', 'Mission complete'], symptom: 'Symptom', healthy: 'Expected when healthy', hint: 'Show hint', restart: 'Retry mission', newCase: 'New case',
    disconnect: 'Disconnect supply', reconnect: 'Reconnect supply', breakFeed: 'Open current path', closeFeed: 'Close current path',
    openSwitch: 'Open S1', closeSwitch: 'Close S1', powerOn: 'Supply connected', powerOff: 'Supply disconnected',
    feedOpen: 'Current path open', feedClosed: 'Current path closed', switchOpen: 'S1 commanded open', switchClosed: 'S1 commanded closed',
    feedHint: 'For total current, connect the supply, open the current path, and set the meter to DC current with A/mA. Put the leads on the top-left junction and R1 terminal A.',
    boardHelp: 'Select a lead on the meter, then tap a terminal or junction.', readingSaved: 'Reading {number} recorded.',
    evidence: 'Measurement evidence', record: 'Record reading', emptyEvidence: 'Record a reading from the multimeter to use as evidence.', investigate: 'Back to the multimeter',
    chooseEvidence: 'Check the readings that support your diagnosis.', component: 'Component', fault: 'Fault type', select: 'Select', diagnose: 'Submit diagnosis',
    repair: 'Repair', replacement: 'Replacement component', replace: 'Replace component', verify: 'Verify repair', review: 'Mission result', diagnosis: 'Diagnosis',
    before: 'Before', after: 'After', quantity: 'Measurement', repairReady: 'Reconnect the supply and close the current path before verifying. Disconnect one lead if the meter is still connected as an ammeter.',
    partLabel: 'Selected component', partHint: 'Select a component to see its nominal value. Use the multimeter to see actual readings.',
    storageWarning: 'Progress could not be saved because browser storage is unavailable.',
    kinds: { 'resistor-open': 'Open resistor', 'resistor-short': 'Shorted resistor', 'resistor-drift': 'Resistor value drift', 'switch-open': 'Switch stuck open' },
    metrics: { total: 'Total current', r1: 'R1 voltage', r2: 'R2 voltage', midpoint: 'Midpoint voltage', openCurrent: 'Current with S1 open', r1Ohms: 'R1 resistance' },
    notices: {
      pickDiagnosis: 'Choose a component and a fault type.', moreEvidence: 'This evidence does not distinguish the causes. Select another reading or try a hint.',
      wrongDiagnosis: 'The diagnosis does not fit the evidence yet. Compare the measured conditions with your hypothesis.', diagnosed: 'The evidence supports your diagnosis. Replace the faulty component.',
      wrongRepair: 'Replacing this component did not resolve the fault. Revisit your diagnosis.', replaced: 'Component replaced. Restore the test connections, then verify the repair.',
      repairFirst: 'Replace the faulty component before running verification.', restoreSetup: 'Reconnect the supply and close the current path. Disconnect one lead if the ammeter is still attached.',
      verificationFailed: 'The circuit has yet to match the healthy readings.', complete: 'The readings are back to the healthy values.'
    }
  }
};
