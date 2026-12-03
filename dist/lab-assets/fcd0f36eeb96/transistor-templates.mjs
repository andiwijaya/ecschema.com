export const transistorTemplates = [
  {
    slug: 'bjt-astable', type: 'bjt', transient: true, instrument: true, featured: true,
    id: ['Osilator dua transistor', 'Buat dua LED berkedip bergantian dengan transistor NPN dan kapasitor silang.',
      'Q1 dan Q2 memakai catu DC 5 V. C1 menghubungkan kolektor Q1 ke basis Q2. C2 menghubungkan kolektor Q2 ke basis Q1. Saat satu kolektor turun, kapasitor mendorong basis sisi lawan ke bawah. Resistor 33 kΩ kemudian mengisi kapasitor sampai sisi lawan aktif. LED menyala saat kolektor pada sisinya rendah.',
      'Mulai dengan pemicu tertutup. Pilih Langkah sekali, lalu Lepas pemicu dan Jalankan. Tunggu trigger osiloskop terkunci sebelum membandingkan periode stabil kedua kolektor. Ubah C1 dari 10 µF ke 20 µF, ulangi pemicu, dan bandingkan lebar HIGH. Ubah C2 ke 20 µF untuk memulihkan simetri. Ketuk kolektor atau basis untuk menelusuri siklus.'],
    en: ['Two-transistor oscillator', 'Blink two LEDs alternately with NPN transistors and cross-coupled capacitors.',
      'Q1 and Q2 use a 5 V DC supply. C1 couples the Q1 collector to the Q2 base. C2 couples the Q2 collector to the Q1 base. When one collector falls, the capacitor drives the opposite base downward. A 33 kΩ resistor then charges that capacitor until the other transistor conducts. Each LED lights when its collector is low.',
      'Start with the trigger switch closed. Select Step once, then Release trigger and Run. Wait for the scope trigger to lock before comparing the steady periods at both collectors. Change C1 from 10 µF to 20 µF, repeat the trigger sequence, and compare HIGH widths. Change C2 to 20 µF to restore symmetry. Probe a base or collector to trace the cycle.'],
    timing: { id: [['C1/C2 10 µF', '≈ 495 ms · 2,02 Hz'], ['C1 20 µF / C2 10 µF', '≈ 740 ms · CH1 31%, CH2 66% HIGH'], ['C1/C2 20 µF', '≈ 990 ms · lebar pulsa kembali seimbang']],
      en: [['C1/C2 10 µF', '≈ 495 ms · 2.02 Hz'], ['C1 20 µF / C2 10 µF', '≈ 740 ms · CH1 31%, CH2 66% HIGH'], ['C1/C2 20 µF', '≈ 990 ms · balanced pulse widths']] },
    related: ['bjt-common-emitter', 'npn-switch', 'bjt-discrete-logic', 'bjt-emitter-follower', 'bjt-constant-current',
      'bjt-zener-regulator', 'bjt-level-shifter', 'bjt-latch', 'bjt-schmitt-trigger', '555-enabled-blink', 'arduino-enabled-blink']
  },
  {
    slug: 'bjt-common-emitter', type: 'bjt', transient: true, instrument: true,
    id: ['Penguat transistor common-emitter', 'Ukur gain dan pembalikan fase penguat NPN diskret.',
      'Rangkaian pembias menempatkan Q1 pada daerah aktif. Sinyal kecil masuk lewat C1 dan ayunan kolektor berlawanan dengan basis. Resistor emitor membuat penguatan lebih stabil terhadap perubahan arus.',
      'Jalankan sampai bentuk gelombang stabil. Bandingkan kolektor pada CH1 dengan basis pada CH2. Keluaran sekitar 0,91 Vpp dan masukan sekitar 0,196 Vpp, sehingga besar gain sekitar 4,65. Pilih FG1 dan naikkan amplitudo ke 2 Vpp untuk melihat clipping.'],
    en: ['Common-emitter transistor amplifier', 'Measure gain and phase inversion in a discrete NPN amplifier.',
      'The bias resistors set Q1 in its active region. C1 couples a small signal into the base. The collector swings in the opposite direction. The emitter resistor helps stabilize the gain.',
      'Run until the waveform settles. Compare the collector on CH1 with the base on CH2. The output is about 0.91 Vpp for a 0.196 Vpp input, a gain magnitude near 4.65. Select FG1 and raise the amplitude to 2 Vpp to see clipping.'],
    related: ['bjt-emitter-follower', 'opamp-inverting']
  },
  {
    slug: 'bjt-discrete-logic', type: 'bjt', transient: true, instrument: true,
    id: ['Gerbang NOT, NAND, dan NOR dari transistor', 'Uji tiga gerbang logika yang dirakit dengan NPN dan resistor.',
      'NOT memakai satu transistor, NAND memakai dua transistor seri, dan NOR memakai dua transistor paralel. Resistor pull-up membuat keluaran naik saat lintasan ke GND terbuka.',
      'Coba 00, 01, 10, dan 11 lewat tombol A dan B. Probe sederhana membaca NOT(A), CH1 membaca NAND, dan CH2 membaca NOR. Keluaran HIGH mendekati 5 V. Keluaran LOW sekitar 0,20 V, atau 0,40 V untuk NAND dengan dua transistor aktif.'],
    en: ['Discrete transistor NOT, NAND, and NOR gates', 'Test three logic gates built from NPN transistors and resistors.',
      'NOT uses one transistor, NAND uses two transistors in series, and NOR uses two in parallel. A pull-up resistor raises each output while its path to ground is open.',
      'Try 00, 01, 10, and 11 with the A and B buttons. The basic probe reads NOT(A), CH1 reads NAND, and CH2 reads NOR. HIGH is near 5 V. LOW is about 0.20 V, or about 0.40 V for NAND with both transistors on.'],
    timing: { id: [['A B · 00', 'NOT 1 · NAND 1 · NOR 1'], ['01', '1 · 1 · 0'], ['10', '0 · 1 · 0'], ['11', '0 · 0 · 0']],
      en: [['A B · 00', 'NOT 1 · NAND 1 · NOR 1'], ['01', '1 · 1 · 0'], ['10', '0 · 1 · 0'], ['11', '0 · 0 · 0']] },
    related: ['logic-truth-table', 'npn-switch', 'bjt-level-shifter']
  },
  {
    slug: 'bjt-emitter-follower', type: 'bjt', transient: true, instrument: true,
    id: ['Buffer transistor emitter follower', 'Bandingkan beban langsung dengan beban yang digerakkan melalui buffer NPN.',
      'Emitor mengikuti tegangan basis sambil menyediakan arus ke beban. T1 mengalihkan beban 330 Ω antara jalur langsung dan emitor. Pada jalur langsung, resistansi sumber 1 kΩ membentuk pembagi tegangan dengan beban.',
      'Pilih Lewat buffer dan ukur Vpp pada CH2. Hasilnya sekitar 0,969 Vpp untuk masukan 1 Vpp. Alihkan ke Langsung dan ukur sekitar 0,248 Vpp. Pindahkan probe ke basis dan emitor untuk melihat beda DC sekitar 0,70 V.'],
    en: ['Emitter-follower transistor buffer', 'Compare a directly connected load with one driven through an NPN buffer.',
      'The emitter follows the base voltage while supplying current to the load. T1 routes the 330 Ω load either directly or through the emitter. On the direct path, the 1 kΩ source resistance forms a divider with the load.',
      'Select Through buffer and measure CH2 near 0.969 Vpp for a 1 Vpp input. Select Direct and compare about 0.248 Vpp. Probe the base and emitter to see a DC difference around 0.70 V.'],
    related: ['bjt-common-emitter', 'opamp-voltage-follower']
  },
  {
    slug: 'bjt-constant-current', type: 'bjt',
    id: ['LED arus konstan dengan transistor', 'Ubah catu DC dan lihat kapan transistor tidak lagi mampu menjaga arus LED.',
      'Dua dioda membias basis Q1. Resistor emitor 150 Ω mengubah tegangan emitor menjadi arus. Selama kolektor memiliki cukup tegangan, arus LED mendekati arus yang ditentukan oleh resistor itu.',
      'Pilih LED1 untuk membaca sekitar 4,61 mA pada catu 9 V. Ubah B1 ke 5 V dan bandingkan arusnya. Turunkan lagi ke 3 V untuk melihat arus menurun ketika tegangan untuk rangkaian berkurang.'],
    en: ['Constant-current transistor LED driver', 'Change the DC supply and see when the transistor can no longer regulate LED current.',
      'Two diodes bias Q1. The 150 Ω emitter resistor turns emitter voltage into current. With enough collector voltage, LED current stays near the value set by that resistor.',
      'Select LED1 to read about 4.61 mA at 9 V. Change B1 to 5 V and compare. Lower it to 3 V and see the current fall as the available voltage drops.'],
    readings: [['LED1 · 9 V', '≈ 2.000 V', '≈ 4.61 mA', '≈ 9.22 mW']],
    related: ['bjt-zener-regulator', 'npn-switch']
  },
  {
    slug: 'bjt-zener-regulator', type: 'bjt',
    id: ['Regulator transistor dan dioda Zener', 'Uji regulator diskret saat beban bertambah atau tegangan masukan turun.',
      'ZD1 yang dibias balik menyediakan referensi nominal 5,1 V. Q1 meneruskan arus ke beban dan mengeluarkan tegangan basis dikurangi tegangan basis–emitor. Pada 9 V dan 470 Ω, keluaran sekitar 4,40 V.',
      'Buka DMM untuk membaca emitor Q1. Pilih ZD1 dan lihat tegangan anoda terhadap katoda serta status breakdown balik. Kecilkan beban ke 100 Ω, lalu turunkan masukan ke 4,8 V untuk melihat penurunan keluaran.'],
    en: ['Transistor and Zener voltage regulator', 'Test a discrete regulator under heavier load or a lower input voltage.',
      'Reverse-biased ZD1 provides a nominal 5.1 V reference. Q1 supplies load current and outputs the base voltage minus the base–emitter drop. At 9 V with a 470 Ω load, the output is about 4.40 V.',
      'Open the DMM to read the Q1 emitter. Select ZD1 to see anode-to-cathode voltage and reverse breakdown. Change the load to 100 Ω, then lower the input to 4.8 V and observe the output drop.'],
    readings: [['Q1 E · 470 Ω', '≈ 4.402 V', '≈ 9.37 mA', '—'], ['ZD1 · K−A', '≈ 5.106 V', '≈ 5.63 mA', '≈ 28.8 mW']],
    related: ['power-supply-12v', 'bjt-constant-current']
  },
  {
    slug: 'bjt-level-shifter', type: 'bjt', transient: true, instrument: true,
    id: ['Pengubah level logika 5 V ke 3,3 V', 'Gunakan NPN open collector untuk menghasilkan sinyal 3,3 V yang terbalik.',
      'FG1 memberi HIGH 5 V dan LOW 0 V pada resistor basis. Saat Q1 aktif, kolektor ditarik mendekati 0 V. Saat Q1 padam, resistor pull-up mengangkat kolektor ke 3,3 V.',
      'Ukur keluaran pada CH1 dan sinyal masuk pada CH2. Keluaran berubah antara sekitar 0,20 V dan 3,3 V. Lepas kabel dari catu 3,3 V ke pull-up, lalu amati mengapa HIGH tidak terbentuk.'],
    en: ['5 V to 3.3 V transistor level shifter', 'Use an open-collector NPN to create an inverted 3.3 V signal.',
      'FG1 applies 5 V HIGH and 0 V LOW through the base resistor. When Q1 conducts, it pulls the collector near ground. When Q1 turns off, a pull-up resistor raises the collector to 3.3 V.',
      'Measure the output on CH1 and the input on CH2. The output changes between about 0.20 V and 3.3 V. Disconnect the pull-up from the 3.3 V supply and observe why the HIGH level no longer forms.'],
    related: ['arduino-adc-pwm', 'esp32-gpio-adc-pwm']
  },
  {
    slug: 'bjt-latch', type: 'bjt', transient: true, instrument: true,
    id: ['Latch satu bit dari dua transistor', 'Set dan reset dua transistor yang mempertahankan posisi LED setelah tombol dilepas.',
      'Dua resistor silang menghubungkan kolektor tiap transistor ke basis pasangannya. Ketika satu transistor aktif, kolektornya rendah dan menahan transistor lawan padam. Rangkaian bisa bertahan pada salah satu dari dua keadaan selama catu aktif.',
      'Pilih Lepas untuk melepas posisi Reset awal. Pilih Set lalu Lepas, dan lihat LED1 tetap menyala. Pilih Reset lalu Lepas, dan lihat LED2 yang menyala. Amati kedua kolektor pada CH1 dan CH2.'],
    en: ['Two-transistor one-bit latch', 'Set and reset two transistors that keep the LED state after the button is released.',
      'Two cross-coupled resistors connect each collector to the opposite base. When one transistor conducts, its low collector holds the opposite transistor off. Either of the two states can persist while power is present.',
      'Select Release to remove the initial Reset. Select Set, then Release, and observe that LED1 stays on. Select Reset, then Release, and observe LED2. Compare the collector voltages on CH1 and CH2.'],
    related: ['bjt-astable', 'bjt-discrete-logic']
  },
  {
    slug: 'bjt-schmitt-trigger', type: 'bjt', transient: true, instrument: true,
    id: ['Schmitt trigger dua transistor', 'Ukur dua ambang yang berbeda pada masukan segitiga.',
      'Emitor bersama dan umpan balik dari kolektor Q1 membuat keluaran berpindah pada dua tegangan masukan. C1 pada basis Q2 memberi lintasan transien model. Ambang yang diukur berlaku untuk fixture dan frekuensi ini.',
      'Jalankan dengan FG1 segitiga 2 Hz. CH1 adalah keluaran dan CH2 adalah masukan. Gunakan pembacaan masukan saat CH1 melintasi level 2,92 V. Ambang naik sekitar 1,32 V dan ambang turun sekitar 0,88 V. Selisihnya adalah lebar histeresis.'],
    en: ['Two-transistor Schmitt trigger', 'Measure two distinct switching thresholds on a triangle input.',
      'The common emitter path and feedback from the Q1 collector make the output switch at two input voltages. C1 at the Q2 base provides a transient path in the model. The measured thresholds apply to this circuit and frequency.',
      'Run FG1 on its 2 Hz triangle setting. CH1 is the output and CH2 the input. Read the input when CH1 crosses 2.92 V. The rising threshold is about 1.32 V and the falling threshold about 0.88 V. Their difference is the hysteresis width.'],
    timing: { id: [['Ambang naik', '≈ 1,32 V'], ['Ambang turun', '≈ 0,88 V'], ['Lebar histeresis', '≈ 0,44 V']],
      en: [['Rising threshold', '≈ 1.32 V'], ['Falling threshold', '≈ 0.88 V'], ['Hysteresis width', '≈ 0.44 V']] },
    related: ['opamp-comparator', 'bjt-latch']
  }
];
