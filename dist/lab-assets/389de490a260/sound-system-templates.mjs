import { emptyScope } from './scope.mjs';

export const soundSystemSlug = 'sound-system-mono';
export const soundSystemMixerSlug = 'sound-system-mixer';
export const soundSystemToneSlug = 'sound-system-tone';
export const soundSystemOutputSlug = 'sound-system-output';
export const soundSystemAssemblySearch = `?circuit=${soundSystemSlug}&setup=assembly`;

export const soundSystemFaults = {
  input: 'sound-system-input-open',
  clipping: 'sound-system-mixer-clips',
  tone: 'sound-system-tone-fault',
  load: 'sound-system-load-open'
};

export const soundSystemTemplates = [
  [soundSystemSlug,
    ['Sound system mono dua input', 'Ikuti sinyal dari dua generator hingga beban speaker 8 Ω.', 'U1 menjumlahkan dan membalik kedua sinyal. T1 memilih jalur langsung atau filter. Pembagi R5–R6 menurunkan level sebelum U2 menggerakkan R7.', 'Jalankan dengan S1–S3 tertutup dan T1 pada Bypass. CH1 membaca FG1 dan CH2 membaca beban. Pindah CH2 ke keluaran U1 untuk menelusuri sinyal.'],
    ['Two-input mono sound system', 'Trace the signal from two generators to an 8 Ω speaker load.', 'U1 sums and inverts both signals. T1 selects the direct or filtered path. The R5–R6 divider reduces the level before U2 drives R7.', 'Run with S1–S3 closed and T1 set to Bypass. CH1 reads FG1 and CH2 reads the load. Move CH2 to the U1 output to trace the signal.']],
  [soundSystemMixerSlug,
    ['Sound system · Mixer dua input', 'Bandingkan level input A, B, dan campurannya.', 'S1 dan S2 menyambungkan sumber ke R1 dan R2. Besarnya penguatan tiap input ditentukan oleh rasio R3 terhadap resistor input.', 'Gunakan CH2 di keluaran U1. Uji A saja, B saja, lalu keduanya. Atur R3 ke 100 kΩ untuk melihat clipping dan pulihkan ke 20 kΩ.'],
    ['Sound system · Two-input mixer', 'Compare the levels of input A, input B, and their mix.', 'S1 and S2 connect the sources to R1 and R2. The ratio of R3 to each input resistor sets the gain for that input.', 'Use CH2 at the U1 output. Test A alone, B alone, and both. Set R3 to 100 kΩ to see clipping, then restore it to 20 kΩ.']],
  [soundSystemToneSlug,
    ['Sound system · Filter dan bypass', 'Bandingkan level sebelum dan sesudah kontrol nada.', 'R4 dan C1 membentuk filter lolos rendah. Saat T1 pada Filter, pembagi R5–R6 ikut membebani filter. Pada Bypass, kedua probe membaca simpul yang sama.', 'Dengan kedua generator diatur ke 20 Hz, pindah T1 antara Filter dan Bypass. Ulangi pada 5 Hz dan beri waktu gelombang stabil.'],
    ['Sound system · Tone filter and bypass', 'Compare levels before and after the tone filter.', 'R4 and C1 form a low-pass filter. When T1 selects Filter, the R5–R6 divider also loads the filter. In Bypass, both probes read the same node.', 'With both generators at 20 Hz, switch T1 between Filter and Bypass. Repeat at 5 Hz and let the trace settle.']],
  [soundSystemOutputSlug,
    ['Sound system · Penguat keluaran 8 Ω', 'Uji pengikut tegangan U2 pada beban 8 Ω.', 'U2 memakai umpan balik langsung dari OUT ke pin −. Penguatan tegangannya mendekati satu dan tahap keluarannya menyuplai arus ke beban R7.', 'CH1 membaca U2 + dan CH2 membaca R7 atas. Ukur saat S3 tertutup. Buka S3 dan pindahkan CH2 ke U2 OUT untuk memeriksa bagian sebelum kabel beban.'],
    ['Sound system · 8 Ω output stage', 'Test the U2 voltage follower with an 8 Ω load.', 'U2 uses direct feedback from OUT to its − pin. Its voltage gain is near one, and the output stage supplies current to R7.', 'CH1 reads U2 + and CH2 reads the top of R7. Measure with S3 closed. Open S3 and move CH2 to U2 OUT to check the signal before the load lead.']],
  [soundSystemFaults.input,
    ['Sound system · Input A terputus', 'Temukan mengapa sinyal A tidak masuk ke campuran.', 'CH1 tetap membaca FG1. CH2 membaca keluaran mixer, sehingga sinyal yang masih berasal dari B bisa terlihat.', 'Buka S2 untuk menguji A saja. Telusuri FG1 +, R1 kiri, lalu U1 OUT. Pulihkan S1 dan kembalikan S2 ke kondisi tertutup.'],
    ['Sound system · Open input A', 'Find why input A is missing from the mix.', 'CH1 still reads FG1. CH2 reads the mixer output, where the signal from input B remains visible.', 'Open S2 to test A alone. Trace FG1 +, the left side of R1, then U1 OUT. Restore S1 and close S2 again.']],
  [soundSystemFaults.clipping,
    ['Sound system · Mixer clipping', 'Cari tahap pertama yang membatasi puncak sinyal.', 'CH1 membaca sumber uji. CH2 membaca keluaran U1, tempat penguatan berlebih bisa membuat puncak mencapai tegangan catu.', 'Bandingkan puncak di CH1 dan CH2. Periksa R3 dan kembalikan ke 20 kΩ agar sinus pulih.'],
    ['Sound system · Mixer clipping', 'Find the first stage that limits the signal peaks.', 'CH1 reads the test source. CH2 reads U1, where excessive gain can push the signal peaks to the supply rails.', 'Compare the peaks on CH1 and CH2. Check R3 and restore it to 20 kΩ to recover the sine wave.']],
  [soundSystemFaults.tone,
    ['Sound system · Kontrol nada terlalu meredam', 'Temukan mengapa sinyal 20 Hz turun tajam setelah filter.', 'CH1 membaca keluaran mixer. CH2 membaca jalur yang dipilih T1. Kapasitansi C1 mengubah frekuensi yang mulai diredam.', 'Pilih Bypass sebagai pembanding. Pilih Filter lagi lalu pulihkan C1 ke 2,2 µF. Tunggu grafik stabil dan ukur ulang.'],
    ['Sound system · Excessive tone attenuation', 'Find why the 20 Hz signal drops sharply after the filter.', 'CH1 reads the mixer output. CH2 reads the path selected by T1. The value of C1 changes where attenuation starts.', 'Select Bypass for comparison. Select Filter again, restore C1 to 2.2 µF, wait for the trace to settle, and measure again.']],
  [soundSystemFaults.load,
    ['Sound system · Kabel beban terputus', 'Cari kenapa keluaran penguat ada tetapi beban tidak menerima sinyal.', 'CH1 terhubung ke U2 OUT sebelum S3. CH2 terhubung ke R7 di sisi beban.', 'Bandingkan kedua kanal, kemudian tutup S3 untuk menyambungkan kabel dan ukur ulang.'],
    ['Sound system · Open load lead', 'Find why the amplifier has output while the load gets no signal.', 'CH1 is connected to U2 OUT before S3. CH2 is connected to R7 on the load side.', 'Compare the two channels, then close S3 to reconnect the lead and measure again.']]
].map(([slug, id, en]) => ({ slug, id, en, type: 'sound-system', transient: true, instrument: true }));

export const soundSystemParts = [
  ['S1', 'switch', true, 0, 235, 230], ['R1', 'resistor', 10000, 0, 365, 230],
  ['S2', 'switch', true, 0, 235, 369], ['R2', 'resistor', 10000, 0, 365, 369],
  ['U1', 'opamp', null, 0, 560, 286], ['R3', 'resistor', 20000, 0, 548, 474],
  ['R4', 'resistor', 4700, 0, 770, 336], ['T1', 'changeover', 'charge', 0, 923, 286],
  ['C1', 'capacitor', 2.2, 90, 840, 454], ['R5', 'resistor', 30000, 0, 1052, 286],
  ['R6', 'resistor', 10000, 90, 1123, 454], ['U2', 'opamp', null, 0, 1220, 310],
  ['S3', 'switch', true, 0, 1400, 310], ['R7', 'resistor', 8, 90, 1500, 454]
];

export const soundSystemWiring = [
  [
    ['FG1:p', 'S1:a'], ['S1:b', 'R1:a'], ['FG2:p', 'S2:a'], ['S2:b', 'R2:a'],
    ['U1:minus', 'R1:b', 'R2:b', 'R3:a'], ['U1:out', 'R3:b'],
    ['U1:plus', 'G1:g'], ['U1:high', 'B1:p'], ['U1:low', 'B2:n']
  ],
  [
    ['U1:out', 'R4:a', 'T1:a'], ['R4:b', 'T1:b', 'C1:a'], ['T1:c', 'R5:a'],
    ['C1:b', 'G1:g'], ['R5:b', 'R6:a'], ['R6:b', 'G1:g']
  ],
  [
    ['R5:b', 'U2:plus'], ['U2:out', 'U2:minus', 'S3:a'], ['S3:b', 'R7:a'],
    ['R7:b', 'G1:g'], ['U2:high', 'B1:p'], ['U2:low', 'B2:n']
  ]
];

function buildSources(circuit, { add, join, line }, frequency) {
  for (const [y, amplitude] of [[230, .3], [369, .2]]) {
    add('generator', 95, y, 180);
    Object.assign(circuit.components.at(-1).signal, { waveform: 'sine', amplitude, frequency });
  }
  add('battery', 200, 568, 90);
  circuit.components.at(-1).volts = 2;
  add('battery', 200, 691, 90);
  circuit.components.at(-1).volts = 2;
  add('ground', 338, 685);
  join('ground-bus', 338, 631);
  join('positive', 200, 92);
  join('negative', 558, 746);
  line('FG1:n', join('source-a-return', 24, 230), join('source-b-return', 24, 369), join('source-ground', 24, 631), '@ground-bus', 'G1:g');
  line('FG2:n', '@source-b-return');
  line('B1:n', join('supply-ground', 200, 631), 'B2:p');
  line('@supply-ground', '@ground-bus');
  line('B1:p', join('positive-turn', 166, 520), join('positive-rise', 166, 92), '@positive');
  line('B2:n', join('negative-turn', 200, 746), '@negative');
}

function wireStages({ join, line }) {
  line('FG1:p', 'S1:a'); line('S1:b', 'R1:a');
  line('FG2:p', 'S2:a'); line('S2:b', 'R2:a');
  line('R1:b', join('sum-a', 450, 230), join('sum', 450, 310), join('sum-b', 450, 369), 'R2:b');
  line('@sum', 'U1:minus');
  line('@sum-b', join('feedback-u1-left', 450, 474), 'R3:a');
  line('U1:plus', join('mixer-ground-pin', 476, 262), join('mixer-ground', 476, 631), '@ground-bus');
  line('U1:out', join('mixer-out', 676, 286), join('feedback-u1-right', 676, 474), 'R3:b');
  line('@mixer-out', join('filter-in', 676, 336), 'R4:a');
  line('@mixer-out', join('bypass-in', 676, 258), 'T1:a');
  line('R4:b', join('filter-out', 840, 336), 'C1:a');
  line('@filter-out', join('filter-throw', 840, 314), 'T1:b');
  line('T1:c', 'R5:a');
  line('R5:b', join('driver-in', 1123, 286), 'U2:plus'); line('@driver-in', 'R6:a');
  line('U2:out', join('driver-out', 1318, 310), 'S3:a');
  line('U2:minus', join('feedback-u2-in', 1144, 334), join('feedback-u2-left', 1144, 415), join('feedback-u2-right', 1318, 415), '@driver-out');
  line('S3:b', join('load-in', 1500, 310), 'R7:a');
  line('@mixer-ground', join('filter-ground', 840, 631), join('divider-ground', 1123, 631), join('load-ground', 1500, 631), 'R7:b');
  line('C1:b', '@filter-ground'); line('R6:b', '@divider-ground');
  line('@positive', join('positive-u1', 560, 92), join('positive-u2', 1220, 92), 'U2:high');
  line('@positive-u1', 'U1:high');
  line('U1:low', join('negative-u1-turn', 616, 353), join('negative-u1', 616, 746));
  line('@negative', '@negative-u1', join('negative-u2', 1220, 746), 'U2:low');
}

export function buildSoundSystem(circuit, { slug }, layout, assembly) {
  const tone = [soundSystemToneSlug, soundSystemFaults.tone].includes(slug);
  const clipping = slug === soundSystemFaults.clipping;
  buildSources(circuit, layout, tone ? 20 : 10);
  circuit.scope = { ...emptyScope(), reference: 'G1:g', ch1: 'FG1:p', timeDiv: .05, ch1Div: .1, ch2Div: .1 };
  if (assembly) return;

  for (const [id, type, value, rotation, x, y] of soundSystemParts) {
    const resistance = id === 'R3' && clipping ? 100000 : value;
    layout.add(type, x, y, rotation, resistance);
    const item = circuit.components.at(-1);
    if (type === 'switch') item.closed = !(id === 'S1' && slug === soundSystemFaults.input
      || id === 'S3' && slug === soundSystemFaults.load);
    if (type === 'changeover') item.position = tone ? 'discharge' : value;
    if (type === 'capacitor') item.microfarads = slug === soundSystemFaults.tone ? 22 : value;
  }
  wireStages(layout);

  const scope = circuit.scope;
  scope.ch2 = 'R7:a';
  if ([soundSystemMixerSlug, soundSystemFaults.input, soundSystemFaults.clipping].includes(slug)) {
    Object.assign(scope, { ch2: 'U1:out', ch2Div: clipping ? 1 : .2 });
  } else if (tone) {
    Object.assign(scope, { ch1: 'U1:out', ch2: 'T1:c', ch1Div: .2, ch2Div: .2, timeDiv: .02 });
  } else if (slug === soundSystemOutputSlug) {
    scope.ch1 = 'U2:plus';
  } else if (slug === soundSystemFaults.load) {
    scope.ch1 = 'U2:out';
  }
}
