import { emptyCircuit, emptyMeter, part, wire } from './model.mjs';
import { emptyScope } from './scope.mjs';
import { buildICExample, icTemplates } from './ic-templates.mjs';
import { buildPowerExample, powerTemplates } from './power-templates.mjs';
import { boardTemplates, buildBoardExample } from './board-templates.mjs';
import { transistorTemplates } from './transistor-templates.mjs';
import { buildTransistorExample } from './transistor-circuits.mjs';
import { buildRadioAssembly, buildRadioExample, radioTemplates } from './radio-templates.mjs';
import { buildSpeakerExample, speakerAssemblySlug, speakerTemplates } from './speaker-templates.mjs';
import { amplifierAssemblySlug, amplifierCourseTemplates, buildAmplifierCourseExample } from './amplifier-course-templates.mjs';
import { classABSlug, classABTemplates, buildPushPull } from './class-ab-templates.mjs';
import { buildSoundSystem, soundSystemSlug, soundSystemTemplates } from './sound-system-templates.mjs';
import { buildSolarExample, solarTemplate } from './solar-template.mjs';

export const templates = [
  {
    slug: 'ohms-law',
    en: ['Ohm’s Law', 'Predict how changing resistance changes current and power.', 'A 12 V source drives current through a 1 kΩ resistor. Divide voltage by resistance to predict 12 mA. Multiply voltage by current to get 144 mW.', 'Run the example and select R1. Change it to 2 kΩ. Which readings are halved?'],
    id: ['Hukum Ohm', 'Prediksi pengaruh perubahan resistansi terhadap arus dan daya.', 'Baterai 12 V mengalirkan arus melalui resistor 1 kΩ. Bagi tegangan dengan resistansi untuk mendapat 12 mA. Kalikan tegangan dengan arus untuk mendapat 144 mW.', 'Jalankan contoh lalu pilih R1. Ubah nilainya menjadi 2 kΩ. Pembacaan mana yang turun menjadi setengah?'],
    readings: [['R1', '12 V', '12 mA', '144 mW']]
  },
  {
    slug: 'series',
    en: ['Series circuit', 'Follow the same current through two resistors.', 'In series, there is one path. R1 (1 kΩ) and R2 (2 kΩ) add to 3 kΩ. The current is 4 mA through both. The two drops, 4 V and 8 V, add to the battery voltage.', 'Select both resistors in turn. Then increase R2 and compare the current and each voltage drop.'],
    id: ['Rangkaian seri', 'Amati satu arus yang sama melalui dua resistor.', 'Dalam rangkaian seri, arus hanya punya satu jalur. R1 (1 kΩ) dan R2 (2 kΩ) berjumlah 3 kΩ. Arusnya 4 mA di kedua resistor. Jatuh tegangan 4 V dan 8 V berjumlah sama dengan tegangan baterai.', 'Pilih kedua resistor bergantian. Naikkan nilai R2 lalu bandingkan arus dan jatuh tegangan masing-masing.'],
    readings: [['R1', '4 V', '4 mA', '16 mW'], ['R2', '8 V', '4 mA', '32 mW']]
  },
  {
    slug: 'parallel',
    en: ['Parallel circuit', 'See how current divides between branches.', 'The two branches share the same two nodes, so each has 12 V across it. R1 draws 12 mA and R2 draws 6 mA. At a junction, those currents add to 18 mA.', 'Select each resistor and compare the currents. Remove a wire from one branch and check the current in the other branch.'],
    id: ['Rangkaian paralel', 'Lihat bagaimana arus terbagi di tiap cabang.', 'Kedua cabang berbagi dua simpul yang sama, sehingga masing-masing mendapat 12 V. R1 menarik 12 mA dan R2 menarik 6 mA. Pada simpul percabangan, keduanya berjumlah 18 mA.', 'Pilih setiap resistor dan bandingkan arusnya. Lepas kabel pada salah satu cabang lalu cek arus di cabang lainnya.'],
    readings: [['R1', '12 V', '12 mA', '144 mW'], ['R2', '12 V', '6 mA', '72 mW']]
  },
  {
    slug: 'voltage-divider',
    en: ['Voltage divider', 'Measure 6 V between the midpoint and ground.', 'Two equal 1 kΩ resistors in series split the source voltage equally. With no additional load at the midpoint, the probe reads 6 V relative to ground and current is 6 mA.', 'Select the positive probe and tap the midpoint. Put the negative probe on ground. Swap the probes and observe the sign.'],
    id: ['Pembagi tegangan', 'Ukur 6 V antara titik tengah dan ground.', 'Dua resistor seri bernilai 1 kΩ membagi tegangan baterai sama rata. Tanpa beban tambahan pada titik tengah, probe membaca 6 V terhadap ground dan arusnya 6 mA.', 'Pilih probe positif dan ketuk titik tengah. Pasang probe negatif ke ground. Tukar kedua probe dan amati perubahan tandanya.'],
    readings: [['R1', '6 V', '6 mA', '36 mW'], ['R2', '6 V', '6 mA', '36 mW']]
  },
  {
    slug: 'switch',
    en: ['Switch circuit', 'Open the path and watch the current fall to zero.', 'The closed ideal switch joins its two terminals. The 1 kΩ resistor carries 12 mA. Opening the switch breaks the loop and the current falls to 0 mA. A voltage can still exist across its open terminals.', 'Start the lab. Select S1 and open it. Compare current and voltage with the switch closed and open.'],
    id: ['Rangkaian sakelar', 'Buka jalur dan lihat arus turun ke nol.', 'Sakelar ideal yang tertutup menyatukan kedua terminalnya. Resistor 1 kΩ dialiri 12 mA. Saat sakelar dibuka jalurnya terputus dan arus turun menjadi 0 mA. Tegangan masih bisa ada di antara terminal sakelar yang terbuka.', 'Jalankan lab. Pilih S1 lalu buka sakelarnya. Bandingkan arus dan tegangan saat sakelar tertutup dan terbuka.'],
    readings: [['R1 (S1 closed / tertutup)', '12 V', '12 mA', '144 mW'], ['R1 (S1 open / terbuka)', '0 V', '0 mA', '0 mW']]
  },
  {
    slug: 'series-parallel',
    en: ['Series–parallel circuit', 'Track both the total current and the current in each branch.', 'R2 and R3 are 1 kΩ each in parallel, equivalent to 500 Ω. Add 1 kΩ in series for 1.5 kΩ overall. R1 carries 8 mA and drops 8 V. Each parallel branch gets 4 V and carries 4 mA.', 'Change R2 and compare both branch currents. Use a probe to check the voltage common to the branches.'],
    id: ['Rangkaian seri–paralel', 'Telusuri arus total dan arus setiap cabang.', 'R2 dan R3 masing-masing 1 kΩ tersusun paralel dan setara dengan 500 Ω. Tambahkan 1 kΩ secara seri sehingga resistansi total menjadi 1,5 kΩ. R1 dialiri 8 mA dan memiliki jatuh tegangan 8 V. Setiap cabang paralel mendapat 4 V dan dialiri 4 mA.', 'Ubah R2 lalu bandingkan arus kedua cabang. Gunakan probe untuk mengukur tegangan yang sama pada kedua cabang.'],
    readings: [['R1', '8 V', '8 mA', '64 mW'], ['R2', '4 V', '4 mA', '16 mW'], ['R3', '4 V', '4 mA', '16 mW']]
  },
  {
    slug: 'diode-bias', type: 'diode',
    en: ['Diode forward and reverse bias', 'Measure the diode drop, then reverse its connections.', 'The 12 V battery drives a silicon diode through 1 kΩ. The DC model drops about 0.7 V across D1 so the resistor carries about 11.3 mA. Reverse bias gives nearly zero current.', 'Put the red probe on D1 anode and COM on cathode. To test reverse bias, swap the two wire connections at D1.'],
    id: ['Bias maju dan balik dioda', 'Ukur jatuh tegangan dioda, lalu balik sambungannya.', 'Baterai 12 V mengaliri dioda silikon lewat resistor 1 kΩ. Model DC menghasilkan jatuh tegangan sekitar 0,7 V pada D1 dan arus sekitar 11,3 mA. Pada bias balik arus mendekati nol.', 'Pasang probe merah pada anoda D1 dan COM pada katoda. Tukar dua sambungan kabel di D1 untuk mencoba bias balik.'],
    readings: [['D1', '≈ 0.7 V', '≈ 11.3 mA', '≈ 7.9 mW']]
  },
  {
    slug: 'led-current', type: 'led',
    en: ['LED with a current-limiting resistor', 'Compare LED current with 1 kΩ and 2 kΩ.', 'The LED drops about 2 V in this model. From a 12 V supply that leaves about 10 V across the series resistor. Doubling that resistor halves the current, and reversing the LED leaves it dark.', 'Measure between the anode and cathode of LED1. Select R1 and change 1 kΩ to 2 kΩ. Compare branch current and the LED brightness.'],
    id: ['LED dengan resistor pembatas arus', 'Bandingkan arus LED pada 1 kΩ dan 2 kΩ.', 'LED di model ini menjatuhkan sekitar 2 V. Dari suplai 12 V, sekitar 10 V jatuh pada resistor seri. Menggandakan resistansi membagi arus menjadi dua. LED padam ketika dipasang terbalik.', 'Ukur antara anoda dan katoda LED1. Pilih R1 dan ubah 1 kΩ menjadi 2 kΩ. Bandingkan arus cabang dan tingkat nyala LED.'],
    readings: [['LED1', '≈ 2 V', '≈ 10 mA', '≈ 20 mW']]
  },
  {
    slug: 'npn-switch', type: 'npn',
    en: ['NPN low-side switch', 'Use base current to switch a load connected to the positive rail.', 'An NPN transistor conducts when the base is driven above the emitter through R2. With S1 closed it saturates and the 1 kΩ load draws about 11.8 mA. Opening S1 removes base drive.', 'Select Q1 and compare base current and collector–emitter voltage with S1 open and closed. Select R1 to compare load current. Try the linked MOSFET example to switch an LED and measure its current.'],
    id: ['Sakelar NPN di sisi ground', 'Gunakan arus basis untuk mengalihkan beban yang terhubung ke suplai positif.', 'Transistor NPN menghantar ketika tegangan basis dinaikkan terhadap emitor lewat R2. Saat S1 tertutup transistor jenuh dan beban 1 kΩ menarik sekitar 11,8 mA. Membuka S1 melepas penggerak basis.', 'Pilih Q1 dan bandingkan arus basis serta tegangan kolektor–emitor saat S1 terbuka dan tertutup. Pilih R1 untuk membandingkan arus beban. Gunakan contoh MOSFET tertaut untuk mengalihkan LED dan mengukur arusnya.'],
    readings: [['Q1', '≈ 0.2 V', '≈ 11.8 mA', '≈ 3 mW']],
    related: ['mosfet-led-switch', 'bjt-discrete-logic']
  },
  {
    slug: 'pnp-switch', type: 'pnp',
    en: ['PNP high-side switch', 'Drive the base below the emitter to switch a load connected to ground.', 'With the emitter on the positive rail, S1 and R2 pull the base down. The saturated PNP supplies about 11.8 mA to the 1 kΩ load. Opening S1 removes base drive.', 'Measure from emitter to collector, then swap the leads. Open S1 and compare the current through R1.'],
    id: ['Sakelar PNP di sisi suplai', 'Turunkan tegangan basis terhadap emitor untuk mengalihkan beban di sisi ground.', 'Dengan emitor pada suplai positif, S1 dan R2 menurunkan tegangan basis. PNP yang jenuh menyuplai sekitar 11,8 mA ke beban 1 kΩ. Membuka S1 melepas penggerak basis.', 'Ukur dari emitor ke kolektor, lalu tukar probe. Buka S1 dan bandingkan arus pada R1.'],
    readings: [['Q1', '≈ −0.2 V', '≈ −11.8 mA', '≈ 3 mW']]
  },
  {
    slug: 'rc-charge-discharge', type: 'rc', transient: true,
    en: ['Capacitor charging and discharging', 'Measure a 1-second RC circuit and flip the switch while it runs.', 'The 12 V battery charges a 1,000 µF capacitor through 1 kΩ. After one time constant (1 s), the capacitor reaches about 7.59 V. Moving the switch to Discharge disconnects the battery and closes the path through the same resistor. The capacitor voltage is continuous as current reverses.', 'Choose Charge and Run. Pause near 1 s and use Step for 0.1 s increments. Choose Discharge, compare the voltage and signed current, then resume. Reset to 0 V and try 2,000 µF to double the time constant.'],
    id: ['Pengisian dan pengosongan kapasitor', 'Ukur rangkaian RC 1 detik dan pindah sakelar di tengah simulasi.', 'Baterai 12 V mengisi kapasitor 1.000 µF melalui resistor 1 kΩ. Setelah satu konstanta waktu (1 detik), tegangan kapasitor sekitar 7,59 V. Posisi Kosongkan melepaskan baterai dan menutup lintasan melalui resistor yang sama. Tegangan kapasitor tetap kontinu ketika arus berbalik.', 'Pilih Isi dan Jalankan. Jeda mendekati 1 detik dan gunakan Langkah untuk maju 0,1 detik. Pilih Kosongkan, bandingkan tegangan dan tanda arus, lalu lanjutkan. Ulang dari 0 V dan coba 2.000 µF untuk menggandakan konstanta waktu.'],
    readings: [['C1 · 0 s', '0 V', '+12 mA', '0 W'], ['C1 · 1 s', '≈ 7.59 V', '≈ +4.41 mA', '≈ +33.5 mW'], [['C1 · 5 s, sesudah Kosongkan', 'C1 · 5 s, after Discharge'], '≈ 11.92 V', '≈ −11.92 mA', '≈ −142 mW']]
  },
  {
    slug: 'led-capacitor-fade', type: 'rc-led', transient: true,
    en: ['LED fade with a capacitor', 'Disconnect the battery and watch stored charge keep the LED lit briefly.', 'C1 charges through R1. R3 limits current through the LED and R2 provides a discharge path after LED current falls near zero. After disconnecting the supply, the capacitor powers the LED for a short time as its voltage falls.', 'Run with T1 in Charge, then choose Discharge. Watch LED1 and the C1 traces. Select LED1 to read its falling current. Repeat with a larger capacitor and compare the fade.'],
    id: ['LED meredup dengan kapasitor', 'Lepas suplai dan lihat muatan kapasitor menjaga LED menyala sesaat.', 'C1 diisi melalui R1. R3 membatasi arus LED dan R2 menyediakan lintasan pengosongan setelah arus LED mendekati nol. Setelah suplai dilepas, kapasitor menyalakan LED sesaat sambil tegangannya turun.', 'Jalankan dengan T1 pada posisi Isi, lalu pilih Kosongkan. Amati LED1 dan grafik C1. Pilih LED1 untuk membaca arusnya yang menurun. Ulangi dengan kapasitor lebih besar dan bandingkan waktu redupnya.'],
    readings: [[['LED1 · Saat suplai dilepas setelah 5 s', 'LED1 · Supply disconnected after 5 s'], '≈ 2 V', '≈ 7.42 mA', '≈ 14.85 mW'],
      [['LED1 · 1 s setelah suplai dilepas', 'LED1 · 1 s after disconnection'], '≈ 2 V', '≈ 1.25 mA', '≈ 2.51 mW']]
  },
  {
    slug: 'signal-waveforms', type: 'generator', transient: true, instrument: true,
    en: ['Signal generator waveforms', 'View a sine wave on CH1, then try square and triangle waves.', 'The generator starts at 10 Hz and 4 Vpp, with a +1 V offset. The waveform ranges from −1 V to +3 V. The period is 100 ms. The scope reads the output relative to the generator return.', 'Run the circuit. Select FG1 to experiment with waveform and offset. In the scope, change the trigger edge and adjust the level around the waveform midpoint.'],
    id: ['Bentuk gelombang generator', 'Lihat sinus di CH1, lalu coba gelombang kotak dan segitiga.', 'Generator mulai pada 10 Hz dan 4 Vpp, dengan offset +1 V. Gelombang bergerak dari −1 V sampai +3 V. Periodenya 100 ms. Osiloskop mengukur keluaran terhadap terminal referensi generator.', 'Jalankan rangkaian. Pilih FG1 dan ubah bentuk gelombang atau offset. Di osiloskop, ubah tepi trigger dan atur level di sekitar titik tengah gelombang.'],
    readings: [['FG1 · 0.025 s', '3 V', '−3 mA', '−9 mW']]
  },
  {
    slug: 'rc-square-response', type: 'generator', transient: true, instrument: true,
    en: ['Square-wave response of an RC circuit', 'Compare an ideal input edge with capacitor charging and discharging.', 'The input alternates between 0 V and 4 V. A 1 kΩ resistor and a 100 µF capacitor give a time constant of 0.10 s. At the first falling edge, after 0.5 s, the capacitor is near 3.973 V. At 0.6 s it has dropped to about 1.462 V.', 'Run and compare CH1 with CH2. Select FG1 and change the square wave duty cycle from 50% to 25%. Compare the time available to charge and discharge.'],
    id: ['Respons RC terhadap pulsa kotak', 'Bandingkan tepi sinyal masukan dengan pengisian dan pengosongan kapasitor.', 'Masukan berganti antara 0 V dan 4 V. Resistor 1 kΩ dan kapasitor 100 µF memberi konstanta waktu 0,10 s. Pada tepi turun pertama setelah 0,5 s, tegangan kapasitor mendekati 3,973 V. Pada 0,6 s, tegangannya turun ke sekitar 1,462 V.', 'Jalankan dan bandingkan CH1 dengan CH2. Pilih FG1 dan ubah duty cycle dari 50% ke 25%. Amati perbedaan waktu pengisian dan pengosongan.'],
    readings: [['C1 · 0.6 s', '≈ 1.462 V', '≈ −1.462 mA', '≈ −2.137 mW']]
  },
  {
    slug: 'rc-low-pass', type: 'generator', transient: true, instrument: true,
    en: ['RC low-pass filter', 'Use CH1 and CH2 to compare the input and capacitor voltage.', 'The 1 kΩ and 100 µF filter has a cutoff near 1.59 Hz. With a 4 Vpp input, the stable output is about 2.83 Vpp and lags by about 45° or 78.6 ms at cutoff. At 10 Hz, the output drops to about 0.629 Vpp.', 'Run until the readings settle. Keep both channels at the same Volt/div to compare amplitude. Use the time cursors on matching peaks to read the lag. Raise the frequency to 10 Hz and choose 20 ms/div to view the faster wave.'],
    id: ['Filter RC lolos rendah', 'Bandingkan masukan dan tegangan kapasitor lewat CH1 dan CH2.', 'Filter 1 kΩ dan 100 µF memiliki frekuensi potong sekitar 1,59 Hz. Dengan masukan 4 Vpp, keluaran stabil sekitar 2,83 Vpp dan tertinggal sekitar 45° atau 78,6 ms pada frekuensi potong. Pada 10 Hz, keluaran turun ke sekitar 0,629 Vpp.', 'Jalankan sampai pembacaan stabil. Samakan Volt/div kedua kanal untuk membandingkan amplitudo. Pakai kursor waktu pada puncak yang sepadan untuk membaca selisihnya. Naikkan frekuensi ke 10 Hz dan pilih 20 ms/div untuk melihat gelombang yang lebih cepat.'],
    readings: [['CH1', '4 Vpp', '—', '—'], ['CH2 · 1.59 Hz', '≈ 2.830 Vpp', '—', '—'], ['CH2 · 10 Hz', '≈ 0.629 Vpp', '—', '—']]
  },
  {
    slug: 'rl-step-response', type: 'rl', transient: true, instrument: true,
    en: ['RL current step response', 'Watch current rise in a 100 Ω and 10 H series circuit.', 'At time zero the inductor current is 0 A. A 12 V step drives it towards 120 mA with a time constant of 100 ms. The resistor is on the ground side, so CH1 measures the voltage across it.', 'Use Step once to reach 100 ms and again to reach 300 ms. Compare the current trace with CH1 voltage divided by 100 Ω. Reset, select L1 and change the inductance to see how it changes the rise time.'],
    id: ['Respons arus rangkaian RL', 'Amati kenaikan arus pada rangkaian seri 100 Ω dan 10 H.', 'Pada waktu nol, arus induktor 0 A. Tegangan 12 V mendorong arus menuju 120 mA dengan konstanta waktu 100 ms. Resistor berada di sisi ground sehingga CH1 mengukur tegangan pada resistor.', 'Tekan Langkah sekali hingga 100 ms, lalu lanjut sampai 300 ms. Bandingkan grafik arus dengan tegangan CH1 dibagi 100 Ω. Ulangi dengan nilai induktansi L1 yang berbeda untuk membandingkan waktu naik.'],
    readings: [['R1 · 100 ms', '≈ 7.585 V', '≈ 75.85 mA', '≈ 575.4 mW'], ['R1 · 300 ms', '≈ 11.403 V', '≈ 114.03 mA', '≈ 1.300 W']]
  },
  {
    slug: 'mosfet-led-switch', type: 'mosfet',
    en: ['LED switch with an N-channel MOSFET', 'Use the gate voltage to turn an LED on and off.', 'R1 pulls the gate down when S1 opens. Closing S1 sets the gate 12 V above the source. The channel conducts and the LED and its 1 kΩ resistor draw about 10 mA.', 'Select M1 to read gate–source voltage. Turn the gate on and off, then select LED1 to compare branch current. Use the multimeter between G and S to verify the controlling voltage.'],
    id: ['Sakelar LED dengan MOSFET kanal-N', 'Kendalikan LED dengan tegangan pada gate.', 'R1 menarik gate ke ground ketika S1 dibuka. Menutup S1 menaikkan gate menjadi 12 V terhadap Source. Kanal menghantar dan LED serta resistor seri 1 kΩ dialiri sekitar 10 mA.', 'Pilih M1 untuk membaca tegangan Gate–Source. Nyalakan dan matikan gate, lalu pilih LED1 untuk membandingkan arus. Pasang multimeter antara G dan S untuk memastikan tegangan pengendali.'],
    readings: [[['LED1 · gate mati', 'LED1 · gate off'], '—', '0 mA', '0 W'],
      [['LED1 · gate aktif', 'LED1 · gate on'], '≈ 2.000 V', '≈ 10.00 mA', '≈ 20.00 mW']]
  },
  {
    slug: 'relay-driver', type: 'relay', transient: true, instrument: true, featured: true,
    en: ['MOSFET relay driver with flyback diode', 'Use a MOSFET and relay to switch an LED on an isolated load circuit.', 'Closing S1 drives M1 and raises the current in the 120 Ω, 10 H coil. At 60 mA the relay switches COM to NO and lights the LED on a separate supply. Opening S1 lets the coil current circulate through D1 until the current falls to 25 mA and the relay returns to NC. The pull-down resistor keeps the gate at 0 V with S1 open. CH1 and CH2 share the control ground. Measure the load differentially with the multimeter across two points on the load side.', 'Enable the gate at 0 s and use Step to reach 0.400 s. Disable the gate and resume. Watch the release time and the drain voltage. On the scope, trigger on the CH1 falling edge at 6 V and use 50 ms/div. The relay should pick up at about 76.4 ms and release at about 502 ms on the simulation clock.'],
    id: ['Driver relai dengan MOSFET dan dioda flyback', 'Kendalikan LED di rangkaian beban terpisah dengan MOSFET dan relai.', 'Menutup S1 mengaktifkan M1 dan menaikkan arus kumparan 120 Ω, 10 H. Pada 60 mA, COM pindah ke NO dan menyalakan LED dari suplai terpisah. Membuka S1 membuat arus kumparan bersirkulasi melalui D1. Saat turun ke 25 mA, relai kembali ke NC. Resistor pull-down menjaga gate di 0 V ketika S1 terbuka. CH1 dan CH2 memakai ground kontrol. Ukur beban dengan multimeter di antara dua titik pada sisi beban.', 'Aktifkan gate pada 0 s dan gunakan Langkah sampai 0,400 s. Matikan gate lalu lanjutkan simulasi. Bandingkan waktu lepas relai dengan tegangan Drain. Gunakan trigger CH1 turun di 6 V dan 50 ms/div. Relai menarik sekitar 76,4 ms dan melepas sekitar 502 ms pada jam simulasi.'],
    readings: [[['K1 · tarik (76,4 ms)', 'K1 · pickup (76.4 ms)'], '—', '60 mA', '—'],
      [['Tepi OFF · 400 ms (CH2 dan K1)', 'Turn-off · 400 ms (CH2 and K1)'], '≈ 12.705 V', '≈ 99.10 mA', '—'],
      [['K1 · lepas (502 ms)', 'K1 · release (502 ms)'], '—', '25 mA', '—']]
  },
  ...icTemplates,
  ...powerTemplates,
  solarTemplate,
  ...boardTemplates,
  ...transistorTemplates,
  ...radioTemplates,
  ...speakerTemplates,
  ...amplifierCourseTemplates,
  ...classABTemplates,
  ...soundSystemTemplates
];

export const assemblyTemplateSlugs = ['radio-mw-am', speakerAssemblySlug, amplifierAssemblySlug, classABSlug, soundSystemSlug];

export function templateCircuit(slug, language = 'en', { assembly = false } = {}) {
  const lesson = templates.find(t => t.slug === slug) ?? templates[0];
  const circuit = emptyCircuit(lesson[language][0]);
  const add = (type, x, y, rotation = 0, ohms = 1000) => {
    const item = part(circuit, type, x, y);
    item.rotation = rotation;
    if (type === 'resistor') item.ohms = ohms;
    circuit.components.push(item);
    return item.id;
  };
  const join = (id, x, y) => { circuit.junctions.push({ id, x, y }); return `@${id}`; };
  const line = (...points) => points.slice(1).forEach((point, i) => wire(circuit, points[i], point));
  if (lesson === solarTemplate) {
    const toggle = buildSolarExample({ add, join, line });
    circuit.components.find(item => item.id === toggle).closed = false;
    return circuit;
  }
  if (lesson.type === 'radio') {
    const layout = { add, join, line };
    if (assembly && lesson.slug === 'radio-mw-am') {
      circuit.name = language === 'id' ? 'Rakit penerima MW · sumber uji' : 'Build the MW receiver · test source';
      buildRadioAssembly(circuit, lesson, layout);
    } else buildRadioExample(circuit, lesson, layout);
    return circuit;
  }
  if (lesson.type === 'speaker') {
    const starter = assembly && lesson.slug === speakerAssemblySlug;
    if (starter) circuit.name = language === 'id' ? 'Rakit speaker mono · sumber uji' : 'Build a mono speaker · test source';
    buildSpeakerExample(circuit, lesson, { add, join, line }, starter);
    return circuit;
  }
  if (amplifierCourseTemplates.includes(lesson)) {
    const starter = assembly && lesson.slug === amplifierAssemblySlug;
    if (starter) circuit.name = language === 'id' ? 'Rakit amplifier mono · sumber uji' : 'Build a mono amplifier · test source';
    buildAmplifierCourseExample(circuit, lesson.slug, { add, join, line }, starter);
    return circuit;
  }
  if (lesson.type === 'class-ab') {
    const biased = lesson.slug === classABSlug;
    const starter = assembly && biased;
    if (starter) circuit.name = language === 'id' ? 'Rakit kelas AB · sumber uji' : 'Build class AB · test sources';
    buildPushPull(circuit, { add, join, line }, biased, starter);
    return circuit;
  }
  if (lesson.type === 'sound-system') {
    const starter = assembly && lesson.slug === soundSystemSlug;
    if (starter) circuit.name = language === 'id' ? 'Rakit sound system mono · sumber uji' : 'Build a mono sound system · test sources';
    buildSoundSystem(circuit, lesson, { add, join, line }, starter);
    return circuit;
  }
  if (transistorTemplates.includes(lesson)) {
    buildTransistorExample(circuit, slug, { add, join, line });
    return circuit;
  }
  if (boardTemplates.includes(lesson)) {
    buildBoardExample(circuit, lesson, { add, join, line });
    return circuit;
  }
  if (powerTemplates.includes(lesson)) {
    buildPowerExample(circuit, lesson, { add, join, line });
    return circuit;
  }
  if (icTemplates.includes(lesson)) {
    buildICExample(circuit, lesson, { add, join, line });
    return circuit;
  }
  if (lesson.type === 'mosfet' || lesson.type === 'relay') {
    const battery = add('battery', 100, 225, 90);
    const high = join('control-high', 100, 85), low = join('control-low', 100, 419);
    const ground = add('ground', 356, 450);
    const groundRail = join('control-ground', 356, 419);
    const switchId = add('switch', 215, 151);
    circuit.components.find(item => item.id === switchId).closed = false;
    const pullDown = add('resistor', 274, 350, 90, 10000);
    const fet = add('mosfet', 374, 288);
    const gate = join('gate', 274, 288), drain = join('drain', 400, 216);
    const source = join('source', 400, 419), bias = join('gate-return', 274, 419);
    const gateRail = join('gate-supply', 133, 85);
    line(`${battery}:p`, high, gateRail, join('gate-switch-in', 133, 151), `${switchId}:a`);
    line(`${switchId}:b`, join('gate-switch-out', 274, 151), gate, `${fet}:g`);
    line(gate, `${pullDown}:a`);
    line(`${battery}:n`, low, bias, groundRail, source, `${fet}:s`);
    line(`${pullDown}:b`, bias); line(groundRail, `${ground}:g`); line(`${fet}:d`, drain);
    if (lesson.type === 'relay') {
      const coil = add('relay', 515, 158);
      const diode = add('diode', 348, 154, 270);
      const diodeHigh = join('flyback-high', 348, 85);
      const diodeLow = join('flyback-low', 348, 216);
      line(gateRail, diodeHigh, `${coil}:a`); line(diodeHigh, `${diode}:k`);
      line(`${coil}:b`, drain, diodeLow, `${diode}:a`);
      const loadBattery = add('battery', 725, 250, 90);
      const load = add('resistor', 543, 309, 90);
      const led = add('led', 543, 435, 90);
      line(`${loadBattery}:p`, join('load-high', 725, 85), `${coil}:com`);
      line(`${coil}:no`, `${load}:a`);
      line(`${load}:b`, `${led}:a`);
      line(`${led}:k`, join('load-return', 543, 523), join('load-low', 725, 523), `${loadBattery}:n`);
      circuit.scope = { ...emptyScope(), ch1: gate, ch2: drain, reference: source, level: 6, edge: 'falling', timeDiv: .05, ch1Div: 5, ch2Div: 5 };
    } else {
      const load = add('resistor', 470, 85);
      const led = add('led', 569, 153, 90);
      line(gateRail, `${load}:a`);
      line(`${load}:b`, join('led-high', 569, 85), `${led}:a`);
      line(`${led}:k`, join('led-low', 569, 222), drain);
    }
    circuit.meter = { ...emptyMeter(), red: gate, black: source };
    return circuit;
  }
  const parallel = ['parallel', 'series-parallel'].includes(lesson.slug);
  const b = add(lesson.type === 'generator' ? 'generator' : 'battery', 140, 198, 90);
  const g = add('ground', 380, 321);
  const upper = join('top-left', 140, 105);
  const lower = join('bottom-left', 140, 290);
  const earth = join('earth', 380, 290);
  line(`${b}:p`, upper);
  line(`${b}:n`, lower);
  if (lesson.type !== 'pnp' && lesson.type !== 'rc') line(lower, earth);
  line(earth, `${g}:g`);
  if (lesson.type === 'rl') {
    const coil = add('inductor', 340, 105);
    circuit.components.find(item => item.id === coil).henries = 10;
    const resistor = add('resistor', 556, 198, 90, 100);
    const output = join('resistor-top', 556, 105);
    line(upper, `${coil}:a`);
    line(`${coil}:b`, output, `${resistor}:a`);
    line(`${resistor}:b`, join('resistor-return', 556, 290), earth);
    circuit.scope = { ...emptyScope(), ch1: output, reference: earth, timeDiv: .05, ch1Div: 5 };
    circuit.meter = { ...emptyMeter(), red: output, black: earth };
  } else if (lesson.type === 'generator') {
    const generator = circuit.components.find(item => item.id === b);
    const rc = lesson.slug !== 'signal-waveforms';
    const square = lesson.slug === 'rc-square-response';
    if (!rc) generator.signal.offset = 1;
    if (rc) Object.assign(generator.signal, square ? { waveform: 'square', offset: 2, frequency: 1 } : { frequency: 1.59 });
    const r = add('resistor', 353, 105);
    const right = join('output', 560, 105);
    const bottom = join('return', 560, 290);
    line(upper, `${r}:a`); line(`${r}:b`, right);
    if (rc) {
      const c = add('capacitor', 560, 198, 90);
      circuit.components.find(item => item.id === c).microfarads = 100;
      line(right, `${c}:a`); line(`${c}:b`, bottom, earth);
    } else line(right, bottom, earth);
    circuit.scope = { ...emptyScope(), ch1: upper, ch2: rc ? right : null, reference: earth,
      level: generator.signal.offset, timeDiv: rc ? .2 : .02 };
  } else if (lesson.transient) {
    const ledDemo = lesson.type === 'rc-led';
    const selector = add('changeover', 277, 133);
    const r = add('resistor', 434, 133, 0, ledDemo ? 220 : 1000);
    const c = add('capacitor', 565, 211, 90);
    const capTop = join('capacitor-top', 565, 133);
    const capBottom = join('capacitor-bottom', 565, 290);
    line(upper, `${selector}:a`);
    line(`${selector}:c`, `${r}:a`); line(`${r}:b`, capTop, `${c}:a`);
    line(`${c}:b`, capBottom, earth);
    if (ledDemo) {
      const bleed = add('resistor', 663, 211, 90, 2200);
      const limitingResistor = add('resistor', 775, 149, 90);
      const led = add('led', 775, 272, 90);
      const high = join('bleed-top', 663, 100);
      const low = join('bleed-bottom', 663, 349);
      line(capTop, join('capacitor-rail', 565, 100), high, join('led-top', 775, 100), `${limitingResistor}:a`);
      line(high, `${bleed}:a`); line(`${limitingResistor}:b`, `${led}:a`);
      line(`${bleed}:b`, low); line(`${led}:k`, join('led-bottom', 775, 349), low, join('return-rail', 565, 349), capBottom);
    } else {
      const low = join('discharge-return', 202, 290);
      line(lower, low, earth);
      line(`${selector}:b`, join('discharge-path', 202, 161), low);
    }
    circuit.meter = { ...emptyMeter(), red: `${c}:a`, black: `${c}:b` };
  } else if (lesson.type === 'npn' || lesson.type === 'pnp') {
    const npn = lesson.type === 'npn';
    const load = add('resistor', 480, npn ? 105 : 290, npn ? 0 : 180);
    const driver = add('resistor', 414, npn ? 180 : 216, 0, 10000);
    const bias = add('resistor', 428, npn ? 255 : 142, 0, 100000);
    const sw = add('switch', 263, 198);
    const transistor = add(lesson.type, 572, 198);
    const high = join('right-top', 600, 105);
    const low = join('right-bottom', 600, 290);
    const driveRail = join('drive-rail', 202, npn ? 105 : 290);
    const drive = join('drive', 202, 198);
    const base = join('base', 504, 198);
    if (npn) {
      line(upper, driveRail, `${load}:a`); line(`${load}:b`, high, `${transistor}:c`);
      line(`${transistor}:e`, low, earth);
      line(earth, `${bias}:a`);
    } else {
      const biasRail = join('bias-rail', 380, 105);
      line(upper, biasRail, high, `${transistor}:e`); line(`${transistor}:c`, low, `${load}:a`);
      line(`${load}:b`, earth, driveRail, lower);
      line(biasRail, `${bias}:a`);
    }
    line(driveRail, drive, `${sw}:a`); line(`${sw}:b`, `${driver}:a`);
    line(`${driver}:b`, base, `${transistor}:b`); line(`${bias}:b`, base);
  } else if (lesson.type === 'led' || lesson.type === 'diode') {
    const r = add('resistor', 285, 105);
    const device = add(lesson.type, 498, 105);
    const right = join('right-top', 595, 105);
    const bottom = join('right-bottom', 595, 290);
    line(upper, `${r}:a`); line(`${r}:b`, `${device}:a`); line(`${device}:k`, right, bottom, earth);
  } else if (parallel) {
    const leftRail = join('middle-top', 430, 105);
    const rightRail = join('right-top', 595, 105);
    const leftReturn = join('middle-bottom', 430, 290);
    const rightReturn = join('right-bottom', 595, 290);
    if (lesson.slug === 'series-parallel') {
      const first = add('resistor', 285, 105);
      line(upper, `${first}:a`); line(`${first}:b`, leftRail);
    } else line(upper, leftRail);
    const left = add('resistor', 430, 198, 90);
    const right = add('resistor', 595, 198, 90, lesson.slug === 'parallel' ? 2000 : 1000);
    line(leftRail, rightRail, `${right}:a`);
    line(leftRail, `${left}:a`);
    line(`${left}:b`, leftReturn, earth);
    line(`${right}:b`, rightReturn, leftReturn);
    circuit.probe = { p: leftRail, n: `${g}:g` };
  } else {
    const right = join('right-top', 595, 105);
    const bottom = join('right-bottom', 595, 290);
    if (lesson.slug === 'ohms-law') {
      const r = add('resistor', 380, 105);
      line(upper, `${r}:a`); line(`${r}:b`, right);
    } else {
      const r = add('resistor', 285, 105);
      const mid = join('midpoint', 435, 105);
      const second = lesson.slug === 'switch' ? add('switch', 515, 105) : add('resistor', 515, 105, 0, lesson.slug === 'series' ? 2000 : 1000);
      line(upper, `${r}:a`); line(`${r}:b`, mid, `${second}:a`); line(`${second}:b`, right);
      if (lesson.slug === 'voltage-divider') circuit.probe = { p: mid, n: `${g}:g` };
    }
    line(right, bottom, earth);
  }
  return circuit;
}
