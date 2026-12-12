// Guided exercises share the existing tutorial URL and stable Lab entry points.
export const advancedTutorial={
  id:{
    title:'Mengukur dan mencari gangguan',
    lead:'Di desktop pilih Analisis. Di HP buka Lainnya → Analisis. Pilih judul latihan untuk langsung membuka alat. Pengukuran memakai salinan. Tutup jendela untuk kembali ke skema.',
    topics:[
      ['meter','Bedakan RMS AC dan AC+DC','measure',[
        'Pilih Generator audio. Biarkan sinus 1 kHz, 4 Vpp, offset +1 V, beban 1 kΩ dan resistansi sumber 0 Ω. Pilih Rekam dan ukur. Jendela 0,016 s memuat 16 siklus utuh.',
        'Baca rata-rata 1 V, minimum −1 V dan maksimum 3 V. Amplitudo puncak 2 V menghasilkan RMS AC 1,414 V. Dengan offset, RMS total menjadi √(2 + 1) = 1,732 V. Sesaat mengikuti sampel terakhir.',
        'Turunkan rentang menjadi 2 V untuk melihat OL. Port arus juga ditolak. Kembalikan ke V/Ω dan 10 V, lalu rekam ulang. Pada rangkaian aktif, periksa apakah impedansi probe CH2 mengubah hasil.',
        'Untuk C atau L, buka contoh yang memiliki komponen tersebut. Pilih C / L terisolasi, matikan catu dan pilih Isolasi salinan. Uji memakai perubahan tegangan atau arus selama 1 µs dengan energi awal nol.'
      ],'rms','Rata-rata 1 V, RMS AC 1,414 V dan RMS AC+DC 1,732 V pada HP.'],
      ['fft','Bandingkan fase, arus dan spektrum','measure',[
        'Pilih Dua nada, 1 kHz dan 3 kHz, indeks 0,5, 1.024 sampel dan jendela Hann. Dengan 16 ms, jarak bin FFT 62,5 Hz dan laju sampel 64 kSa/s. Puncak satu sisi sekitar 2 V dan 1 V sesudah koreksi jendela.',
        'Kembali ke sinus dan atur Δφ CH2 ke 90°. Bandingkan CH2 − CH1 dengan arus beban. Pada rangkaian aktif, arah positif arus mengikuti urutan terminal komponen. Unduh CSV untuk meninjau sampel.',
        'Generator uji mencakup 0,1 Hz–20 kHz. Coba 20 kHz dengan 0,0002 s dan 1.024 sampel. Gelombang tajam membawa harmonik di atas frekuensi dasar. Naikkan laju sampel dan ulangi sebelum menafsirkan puncak. Setelan yang berubah membuat rekaman sebelumnya kedaluwarsa.',
        'Untuk menguji rancangan, gunakan Generator pada rangkaian dan pilih FG. Pilih CH1, CH2, referensi, dan komponen untuk jejak arus. Penggantian sementara ini hanya berlaku selama pengukuran. Panel generator biasa memakai rentang latihan 0,1–50 Hz.'
      ]],
      ['bode','Ukur gain dan fase filter','analog',[
        'Pilih RC 1 kΩ / 100 µF dan AC · Bode. Tekan Hitung. Pada 1/(2πRC) ≈ 1,592 Hz, gain sekitar −3,01 dB dan fase −45°. Bandingkan dengan RL pada penanda 159,155 Hz.',
        'Pilih pembagi 1 kΩ / 1 kΩ. Titik kerja pada 12 V menghasilkan 6 V. Dalam Sapuan DC, bandingkan kedua ujung rentang. Model linier menganggap kapasitor terbuka dan induktor ideal terhubung singkat pada DC.',
        'Di contoh penguat pembalik, CH2 sekitar 2 Vpp untuk CH1 1 Vpp. Fase berbalik 180°. Untuk non-pembalik, gain sekitar 3. Periksa kliping dan batas rel sebelum menyimpulkan gain.'
      ],'bode','Respons RC di sekitar frekuensi potong dengan penanda gain dan fase.'],
      ['noise','Hitung derau dan toleransi','analog',[
        'Pilih pembagi 1 kΩ / 1 kΩ dan Derau termal. Gunakan 26,85 °C serta pita 10–10.010 Hz. Resistansi ekuivalen 500 Ω menghasilkan sekitar 0,288 µV RMS melalui √(4kTRΔf). Grafik menunjukkan V/√Hz.',
        'Pilih Toleransi, 0 Hz, ±5% dan seed 942. Sudut ekstrem memberi 5,7–6,3 V. Ulangi seed yang sama, lalu coba 0%. Semua sampel kembali ke 6 V. Monte Carlo memakai variasi seragam independen pada paling banyak delapan komponen RLC.',
        'AC dan derau memakai jaringan linier pasif bersuhu seragam. Tambahkan ESR pada C/L, kebocoran pada C, kapasitansi paralel dan koefisien suhu pada R, atau resistansi seri sumber. Nilai awal adalah contoh ideal. Gunakan parameter lembar data untuk komponen pilihanmu.'
      ]],
      ['timing','Baca diagram waktu digital','digital',[
        'Pilih Penghitung 4 bit dan Rekam logika. Delapan tepi naik pada 1 kHz menghasilkan 1000 dalam biner. Q0 membagi frekuensi menjadi 500 Hz. Pilih pemicu Q0, ubah tepi, lalu geser waktu kursor A dan B untuk membaca Δt.',
        'Pilih D flip-flop. Dengan ΔD / T = 0, data berubah bersamaan dengan clock dan melanggar setup. Coba 0,002 untuk pelanggaran hold. Bandingkan dengan mode Ideal. Reset aktif tinggi didahulukan pada waktu yang sama.',
        'Pada Bus, Z melepas jalur. Jika dua penggerak memberi nilai berlawanan, hasilnya X. Dalam Rangkaian aktif, sinyal di antara VIL dan VIH mempertahankan keadaan sebelumnya jika diketahui. Keluaran digital ini merupakan jejak pengamatan tanpa beban balik.'
      ],'timing','Clock, data, reset dan keluaran Q pada tampilan HP mendatar.'],
      ['serial','Uji frame dan sketch','digital',[
        'Pilih UART · I²C · SPI. Rekam 41 A5 dalam heksadesimal dengan 9.600 baud untuk pengirim dan penerima. UART 8N1 memakai satu bit awal, delapan bit data dan satu bit stop. Coba bit stop salah atau ubah baud penerima.',
        'Pilih I²C dan periksa START, alamat 80 (0x50), ACK, data dan STOP. Coba NACK serta STOP hilang. Untuk SPI, cocokkan mode 0–3 dan urutan bit. Uji CS tidak aktif, frame terpotong dan timeout.',
        'Contoh Uno dan ESP32 menjalankan sketch ADC/PWM dan kirim serial. Wire mendukung begin, beginTransmission, write dan endTransmission ke target virtual dengan ACK. SPI mendukung begin, setDataMode, setBitOrder dan transfer dengan pantulan byte. Periksa batas pin di Dukungan papan.',
        'Pustaka eksternal dan pembacaan periferal fisik berada di luar model. Bila instruksi ditolak, gunakan nomor baris di panel Sketch / Serial. Periksa data mentah sebelum memakai frame yang bertanda peringatan.'
      ],'protocol','UART 8N1 dan byte 0x41 serta 0xA5 di HP.'],
      ['diagnosis','Buktikan dan perbaiki gangguan','diagnosis&case=peaks',[
        'Pada Puncak sinyal mendatar, pilih hipotesis tentang R3. Pasang CH2 pada U1:out dengan referensi G1:g. Pilih vpp dan sumber aktif. Ukur selama 1 s dan cocokkan hasil sekitar 4 Vpp dengan puncak terpotong.',
        'Ajukan diagnosis, pulihkan R3 ke 20 kΩ dan ukur ulang. Bukti sebelum perbaikan kedaluwarsa saat revisi berubah. Verifikasi dengan hasil sekitar 1 Vpp.',
        'Pilih 22 kasus lanjutan untuk menguji gangguan berkala dan ganda. Pada kasus ganda, 4,8 V setelah satu tindakan masih gagal. Pulihkan kedua gangguan dan buktikan 6 V. Mode Ujian menyembunyikan petunjuk. Mode Bebas menguji salinan rancangan aktif.'
      ],'diagnosis','Pengukuran CH2 di keluaran mixer sebelum perbaikan.'],
      ['exchange','Simpan bukti dan tukar model','exchange',[
        'Unduh BOM, daftar net dan titik ukur, atau netlist JSON. Impor model memakai urutan pin yang tampil. Untuk resistor gunakan ohm, kohm atau Mohm. Kapasitor menerima pF, nF dan uF. Induktor menerima uH, mH dan H.',
        'Model dioda linier sepotong memakai pin a lalu k, tegangan ambang 0,05–3 V dan resistansi seri 0,001–100 Ω. Nilai bawaan 0,7 V dan 0,05 Ω adalah contoh pembelajaran. Periksa pratinjau sebelum menerapkan ke rancangan. Pemetaan yang tidak didukung ditolak.',
        'Gunakan Ekspor JSON dari menu File untuk menyimpan rancangan lengkap. Simpan berkas asli sebelum membuka hasil di versi lama karena versi lama dapat mengabaikan parameter baru.'
      ]]
    ]
  },
  en:{
    title:'Measurement and troubleshooting',
    lead:'Choose Analysis on desktop or More → Analysis on a phone. Open any exercise below to launch its tool. Measurements use a copy. Close the window to return to the schematic.',
    topics:[
      ['meter','Compare AC and AC+DC RMS','measure',[
        'Choose Audio generator. Keep the 1 kHz sine, 4 Vpp, +1 V offset, 1 kΩ load and zero source resistance. Select Capture and measure. The 0.016 s window contains 16 complete cycles.',
        'Read a 1 V mean, −1 V minimum and 3 V maximum. A 2 V peak gives 1.414 V AC RMS. The offset raises total RMS to √(2 + 1) = 1.732 V. Instant shows the final sample.',
        'Lower the range to 2 V to see OL. The current port is also rejected. Return to V/Ω and 10 V, then capture again. On a real design, check whether the CH2 probe impedance changes your reading.',
        'For C or L, open a circuit containing that part. Choose Isolated C / L, switch power off and select Isolate copy. The model measures the voltage or current change over 1 µs from zero initial energy.'
      ],'rms','A 1 V mean, 1.414 V AC RMS and 1.732 V AC+DC RMS on a phone.'],
      ['fft','Compare phase, current and spectrum','measure',[
        'Choose Two tones, 1 kHz and 3 kHz, depth 0.5, 1,024 samples and a Hann window. At 16 ms, FFT bins are 62.5 Hz apart and the sample rate is 64 kSa/s. Single-sided peaks are about 2 V and 1 V after window correction.',
        'Return to Sine and set Δφ CH2 to 90°. Compare CH2 − CH1 with the load current. In an active design, positive current follows component terminal order. Download the CSV to review samples.',
        'The test generator spans 0.1 Hz–20 kHz. Try 20 kHz, 0.0002 s and 1,024 samples. Sharp waves carry harmonics above the fundamental. Increase the sampling rate and repeat before interpreting peaks. Changing settings marks the previous record as stale.',
        'To drive your design, use Drive active circuit and select an FG. Choose CH1, CH2, reference and a part for the current trace. The override applies only to this capture. The regular generator panel retains its 0.1–50 Hz training range.'
      ]],
      ['bode','Measure filter gain and phase','analog',[
        'Choose RC 1 kΩ / 100 µF and AC · Bode. Select Calculate. At 1/(2πRC) ≈ 1.592 Hz, expect about −3.01 dB and −45°. Compare the RL circuit at its 159.155 Hz marker.',
        'Choose the 1 kΩ / 1 kΩ divider. The operating point gives 6 V at a 12 V input. Compare both endpoints in DC sweep. The linear model opens capacitors and shorts ideal inductors at DC.',
        'In the inverting amplifier example, CH2 is about 2 Vpp for 1 Vpp on CH1 and phase reverses by 180°. The non-inverting example has a gain of about 3. Check clipping and rail limits before reporting gain.'
      ],'bode','RC response around cutoff with the gain and phase marker.'],
      ['noise','Estimate noise and tolerance','analog',[
        'Choose the 1 kΩ / 1 kΩ divider and Thermal noise. Use 26.85 °C with a 10–10,010 Hz band. The 500 Ω equivalent resistance gives about 0.288 µV RMS from √(4kTRΔf). The plot shows V/√Hz.',
        'Choose Tolerance, 0 Hz, ±5% and seed 942. Extreme corners give 5.7–6.3 V. Repeat with the same seed, then try 0%. All samples return to 6 V. Monte Carlo draws independent uniform variations for up to eight RLC components.',
        'AC and noise use passive linear networks at a common temperature. Try C/L series resistance, capacitor leakage, shunt capacitance and temperature coefficient for resistors, or source resistance. The initial settings are ideal examples. Enter parameters from the chosen component data sheet.'
      ]],
      ['timing','Read a digital timing diagram','digital',[
        'Choose 4-bit counter and Capture logic. Eight rising edges at 1 kHz give binary 1000. Q0 divides the frequency to 500 Hz. Trigger on Q0, change the edge and adjust cursor times A and B to read Δt.',
        'Choose D flip-flop. At ΔD / T = 0 the data and clock change together and violate setup. Try 0.002 for a hold violation. Compare Ideal timing. An active-high reset takes priority at the same instant.',
        'On a bus, Z releases the line. Opposing drivers produce X. In Active design a signal between VIL and VIH retains its last known state. The digital output is an observation trace with no feedback load.'
      ],'timing','Clock, data, reset and Q outputs on a landscape phone.'],
      ['serial','Test frames and sketches','digital',[
        'Choose UART · I²C · SPI. Capture hexadecimal 41 A5 at 9,600 baud on both ends. UART 8N1 uses one start bit, eight data bits and one stop bit. Try an invalid stop bit or a different decoder baud rate.',
        'Choose I²C and inspect START, address 80 (0x50), ACK, data and STOP. Test NACK and a missing STOP. For SPI match modes 0–3 and bit order. Try inactive CS, truncation and timeout.',
        'The Uno and ESP32 examples run ADC/PWM sketches and serial transmission. Wire supports begin, beginTransmission, write and endTransmission with an acknowledging virtual target. SPI supports begin, setDataMode, setBitOrder and transfer with byte loopback. See Board support for pin limits.',
        'External libraries and physical peripheral reads are outside this model. For a rejected instruction, check its line in Sketch / Serial. Inspect raw data before relying on any flagged frame.'
      ],'protocol','UART 8N1 with bytes 0x41 and 0xA5 on a phone.'],
      ['diagnosis','Prove a fault and verify the repair','diagnosis&case=peaks',[
        'In Flat peaks, choose the R3 hypothesis. Connect CH2 to U1:out with G1:g as the reference. Select vpp with supply on. Capture for 1 s and match the reading of about 4 Vpp to the flattened peaks.',
        'Submit the diagnosis, restore R3 to 20 kΩ and capture again. The repair changes the revision and makes earlier evidence stale. Verify with a reading of about 1 Vpp.',
        'Choose 22 advanced cases to try intermittent and compound faults. In the compound case, 4.8 V after one repair still fails. Resolve both faults and demonstrate 6 V. Exam mode hides hints. Free mode tests a copy of the open design.'
      ],'diagnosis','CH2 measurement at the mixer output before repair.'],
      ['exchange','Save evidence and exchange models','exchange',[
        'Download the BOM, net and test-point list or JSON netlist. Import a model using the displayed pin order. Use ohm, kohm or Mohm for resistors, pF, nF or uF for capacitors, and uH, mH or H for inductors.',
        'The piecewise linear diode takes pins a then k, a knee of 0.05–3 V and series resistance of 0.001–100 Ω. Defaults of 0.7 V and 0.05 Ω are teaching parameters. Review the preview before applying to the design. Unsupported mappings are rejected.',
        'Use Export JSON in File to save the complete design. Keep the original before opening the document in an older version that might ignore new parameters.'
      ]]
    ]
  }
};
