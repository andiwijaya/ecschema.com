# Checklist ECSchema V10 Arduino Uno, ESP32, dan editor sketch

**Rilis produksi · 29 November 2026 WIB**

[Baseline rilis V9](CHECKLIST_V9_PENYEARAH_REGULATOR_PENGUAT.md) · [Latihan LED dengan sakelar izin V8](CHECKLIST_V8_OP_AMP_555_LOGIKA.md)

V10 menghubungkan sketch yang dapat diedit dengan rangkaian virtual. Latihan utama **LED berkedip dengan Arduino dan tombol izin** memakai rangkaian siap jalan. Pengguna membaca tombol lewat GPIO, mengubah interval di sketch, dan memeriksa hasilnya pada LED, osiloskop, dan Serial Monitor. Centang setiap butir setelah hasilnya terverifikasi.

## 0. Baseline dan cakupan

- [x] Cocokkan produksi dengan rilis V9. Catat commit, fingerprint aset, dan hasil tes awal. Jalankan catu daya 12 V dan latihan 555 dengan sakelar izin sebagai pembanding perilaku lab.
- [x] Gunakan **Arduino Uno R3** dan **ESP32-DevKitC V4 dengan ESP32-WROOM-32E** sebagai varian referensi. Tetapkan pin yang didukung, alias pin di sketch, fungsi tiap pin, dan model suplai USB virtual. Gunakan simbol skematik dan GND bersama dengan instrumen lab. [Arduino Uno R3](https://docs.arduino.cc/hardware/uno-rev3/) · [ESP32-DevKitC V4](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32/esp32-devkitc/user_guide.html)
- [x] Buktikan alur minimum di browser dari sketch yang dapat diedit ke pembacaan tombol, keluaran GPIO, dan Serial Monitor pada kedua board. Pilih runtime lokal berdasarkan hasil uji tersebut. Dokumentasikan sintaks, API, batas eksekusi, serta cara runtime menangani fitur di luar cakupannya.
- [x] Tetapkan model edukatif untuk GPIO, PWM, dan ADC. Cantumkan rentang tegangan, kemampuan pin, resolusi ADC, model pembebanan output, serta asumsi clock dan suplai pada artikel dan bantuan lab.

## 1. Board dan koneksi listrik

- [x] Tambahkan Arduino Uno R3 dengan logika 5 V. Gunakan D2 sebagai input tombol, D9 sebagai keluaran LED dan PWM pada fixture terpisah, dan A0 sebagai input analog. Pastikan pin yang ditampilkan mengikuti pinout dan alias di sketch memilih terminal yang sama. [Pinout resmi Uno R3](https://docs.arduino.cc/static/c57a658e0f7afad334f6f73e82dfd83d/A000066-full-pinout.pdf)
- [x] Tambahkan ESP32 dengan logika 3,3 V. Pakai GPIO23 untuk tombol, GPIO18 untuk LED atau PWM, dan GPIO34 untuk ADC1. Tandai GPIO34 sebagai input dan periksa diagnostik jika sketch memperlakukannya sebagai output atau meminta pull-up internal. [Panduan pin ESP32-DevKitC V4](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32/esp32-devkitc/user_guide.html)
- [x] Hubungkan kedua board ke alur penempatan, geser, rotasi, hapus, Undo/Redo, penyambungan dua terminal, dan pelepasan kabel. Pertahankan identitas pin dan keterbacaan label saat board bergeser atau berputar.
- [x] Implementasikan `INPUT`, `INPUT_PULLUP`, dan `OUTPUT` sesuai kemampuan pin. Pastikan pembacaan berasal dari tegangan terminal hasil solver. Uji input mengambang, ambang HIGH/LOW, pull-up yang ditarik ke GND, dan transisi dari input ke output.
- [x] Buat keluaran GPIO menggerakkan rangkaian lewat solver. Uji LED berbeban, keluaran yang saling melawan, korslet, suplai virtual yang dimatikan, serta masukan di atas batas tegangan ESP32. Sertakan pesan dengan nama board dan pin yang terlibat.
- [x] Uji PWM sebagai pulsa yang dapat dibaca osiloskop. Rekam tepi pulsa pada waktu simulasi, termasuk pulsa di antara dua pembaruan layar. Uji duty cycle 0%, sekitar 25%, sekitar 50%, dan 100% dengan pasangan pin dan API yang didokumentasikan.
- [x] Uji ADC Uno pada A0 dengan resolusi 10 bit dan referensi bawaan 5 V. Uji ADC ESP32 pada GPIO34 dengan resolusi 12 bit dan rentang ukur sesuai atenuasi model yang dipilih. Periksa pembacaan pada beberapa tegangan stabil, saturasi, dan masukan mengambang. Bandingkan tegangan dengan DMM dan jelaskan bahwa angka ADC berasal dari kuantisasi model edukatif. [Referensi ADC Uno](https://docs.arduino.cc/tutorials/uno-rev3/AnalogInput/) · [API ADC Arduino-ESP32](https://docs.espressif.com/projects/arduino-esp32/en/latest/api/adc.html)

## 2. Editor sketch, runtime, dan Serial Monitor

- [x] Sediakan editor yang dapat dipakai pada desktop dan HP. Tampilkan board tujuan, contoh kode awal, indikator perubahan, dan tautan referensi API. Hubungkan pesan kesalahan dengan baris kode bila lokasinya tersedia.
- [x] Jalankan `setup()` sekali per reset dan `loop()` berulang. Dukung tipe, variabel, operasi, fungsi, dan percabangan yang diperlukan latihan serta API dasar `pinMode`, `digitalRead`, `digitalWrite`, `millis`, `delay`, `analogRead`, dan keluaran serial. Tetapkan API PWM untuk masing-masing board dan contoh pemakaiannya. [Referensi PWM ESP32](https://docs.espressif.com/projects/arduino-esp32/en/latest/api/ledc.html)
- [x] Satukan clock sketch dengan clock rangkaian. Uji Jalankan, Jeda, Langkah, dan Reset. Saat dijeda, `millis()`, jadwal pulsa, dan osiloskop ikut berhenti. Reset mengulang `setup()` dan mengosongkan riwayat pengukuran lama.
- [x] Terapkan sketch baru setelah validasi berhasil. Mulai ulang sketch dan akuisisi pada waktu nol. Jika validasi gagal, pertahankan isi editor dan tampilkan kesalahan tanpa menerapkan sebagian perubahan pin.
- [x] Jalankan kode pengguna dalam runtime terisolasi. Batasi waktu eksekusi, jumlah operasi, dan buffer serial. Uji loop tak berujung, kesalahan sintaks, API di luar cakupan, dan spam serial. Pastikan penghentian dan reset tetap dapat digunakan saat sketch bermasalah.
- [x] Sediakan Serial Monitor lokal untuk `Serial.begin()`, `Serial.print()`, dan `Serial.println()`. Uji urutan log, pemisah baris, tombol Bersihkan, navigasi keyboard, dan pembacaan status saat sketch dijeda atau di-reset.

## 3. Latihan utama LED berkedip dengan Arduino dan tombol izin

Sediakan Uno R3 yang sudah terhubung. Tombol izin menghubungkan D2 ke GND saat ditekan, dengan `INPUT_PULLUP` membuat D2 HIGH saat dilepas. D9 menggerakkan LED eksternal melalui resistor **330 Ω**. Pasang CH1 pada D9 dan CH2 pada D2, keduanya terhadap GND. Setel trigger CH1 tepi naik sekitar **2,5 V** dan skala awal **200 ms/div**.

1. Buka latihan dan pilih **Jalankan**. Tombol dilepas, D2 HIGH, dan LED padam.
2. Tekan dan tahan tombol izin. D2 menjadi LOW, LED mulai menyala, lalu berganti keadaan setiap **250 ms**. Amati CH1 dan CH2, lalu cocokkan waktu dengan log perubahan izin di Serial Monitor.
3. Lepaskan tombol ketika LED sedang menyala. LED kembali padam. Tekan lagi untuk memulai pola dari awal.
4. Jeda, ubah interval di sketch dari **250 ms** ke **500 ms**, terapkan, lalu jalankan dan tekan tombol lagi. Bandingkan periode dan duty cycle dengan percobaan pertama.

| Kondisi | Target penerimaan |
| --- | --- |
| Tombol dilepas | D2 HIGH. D9 LOW dan LED padam |
| Tombol ditekan, interval 250 ms | D2 LOW. D9 berosilasi dengan periode sekitar 500 ms, frekuensi 2 Hz, dan duty cycle sekitar 50% |
| Tombol dilepas saat D9 HIGH | Sketch memadamkan LED pada pembacaan tombol berikutnya. Target respons paling lama 10 ms pada waktu simulasi |
| Interval diubah ke 500 ms | Periode sekitar 1 s, frekuensi 1 Hz, dan duty cycle sekitar 50% |
| Jeda dan reset | Jeda menahan waktu dan keadaan. Reset memulai ulang sketch dengan LED padam jika tombol dilepas |

- [x] Jadikan latihan utama contoh unggulan dengan rangkaian, sketch, probe, skala, dan panduan siap jalan. Pakai `millis()` agar sketch bisa memeriksa tombol selama menghitung interval. Tampilkan petunjuk tekan dan lepas yang dapat dioperasikan dengan sentuhan dan keyboard.
- [x] Verifikasi bahwa tombol mengubah tegangan D2 melalui rangkaian dan sketch membaca pin tersebut. Lepas kabel D2 ke tombol, ulangi percobaan, lalu pasang kembali untuk memulihkan perilakunya.
- [x] Ukur periode dan duty cycle pada siklus penuh. Gunakan toleransi awal ±2% untuk periode dan ±2 poin persentase untuk duty cycle. Cocokkan pengukuran ketika simulasi berjalan kontinu, dilangkahkan, serta sesudah jeda dan reset.
- [x] Ubah interval menjadi 500 ms dan periksa periode baru. Masukkan satu kesalahan sintaks, periksa pesan di editor, pulihkan sketch, lalu ulangi pengukuran. Pastikan Serial Monitor mencatat perubahan izin sesuai waktu simulasi.
- [x] Tambahkan latihan pendukung Arduino dengan pembacaan analog dan PWM, serta latihan ESP32 yang menguji GPIO, PWM, dan ADC. Sediakan sketch awal yang dapat diedit, konfigurasi probe, dan hasil ukur acuan untuk masing-masing latihan.
- [x] Terbitkan artikel Bahasa Indonesia dan Inggris untuk latihan utama dan latihan pendukung. Jelaskan input pull-up, hubungan interval dengan periode, cara membaca dua kanal osiloskop, dan perbedaan level logika kedua board. Tautkan latihan utama ke latihan 555 V8.

## 4. Penyimpanan, regresi, dan QA

- [x] Simpan board, ikatan sketch, teks kode, posisi, kabel, dan konfigurasi instrumen. Saat rangkaian dibuka kembali, mulai sesi simulasi dari waktu nol. Verifikasi versi JSON baru dan pembukaan rangkaian lama hingga skema 8.
- [x] Uji simpan/buka lokal dan impor/ekspor JSON lewat kotak teks. Ubah interval menjadi 500 ms, simpan, buka ulang, lalu periksa periode 1 s. Uji JSON rusak dan sketch yang terimpor dengan sintaks keliru tanpa kehilangan pekerjaan yang sedang dibuka.
- [x] Jalankan regresi V1–V9. Utamakan mode DMM, pengukuran osiloskop, peristiwa transien, misi troubleshooting, latihan 555, dan catu daya 12 V. Pastikan rangkaian lama tetap dapat dijalankan melalui tautan sebelumnya.
- [x] Uji lab dalam Bahasa Indonesia dan Inggris pada desktop dan viewport HP **390 × 844** di browser internal. Periksa keterbacaan pin, fokus keyboard, tekan/lepas tombol, edit sketch, pasang/lepas kabel, pengaturan probe, Serial Monitor, dan console. Gunakan kotak teks untuk pengujian JSON.
- [x] Jalankan pemeriksaan sintaks, tes otomatis runtime dan solver, serta build. Catat format JSON, fixture GPIO/PWM/ADC, hasil ukur, batas model, jumlah halaman, dan fingerprint aset.

## 5. Publikasi dan rilis

- [x] Verifikasi tautan langsung dan tombol Bagikan untuk latihan dan artikel V10. Pastikan tautan membuka contoh yang sesuai dan judul, deskripsi, canonical, `hreflang`, serta sitemap benar dalam kedua bahasa.
- [x] Periksa panel persetujuan Google Analytics dan perilaku tag sebelum persetujuan di produksi. Catat cakupan verifikasi Analytics.
- [x] Deploy preview Cloudflare Pages pada tahap implementasi dan cocokkan commit. Jalankan smoke test GPIO, PWM, ADC, dan pengubahan periode pada build tersebut. Browser internal memberi peringatan untuk domain preview, sehingga pengujian interaktif diteruskan pada commit yang sama di domain resmi.
- [x] Promosikan build setelah tes otomatis lulus dan preview terbit. Verifikasi latihan utama serta latihan pendukung di `ecschema.com`. Isi bagian bukti dan centang butir setelah hasilnya terverifikasi.

## Bukti

- Baseline V9 cocok dengan commit [`c9a4455`](https://github.com/andiwijaya/ecschema.com/commit/c9a44557483defe6b35299ceaabb917416b7a149) dan aset `991b88071f67`. Sebanyak 97 tes awal lulus. Di browser, catu daya tetap membaca VOUT 11,997 V dan riak 0,375 Vpp. Latihan 555 membaca periode 720,873 ms dan duty cycle 54,808%.
- Commit aplikasi [`19bd8e9`](https://github.com/andiwijaya/ecschema.com/commit/19bd8e9a3ffd57021bd9ff3c443447c7c2000583) memakai aset `f63ee8c99c42`. Dashboard mengonfirmasi [preview Cloudflare](https://063c1d76.ecschema-com.pages.dev/) terbit. Browser internal memberi peringatan domain pada navigasi preview. Pengujian interaktif dijalankan pada [deployment produksi dari commit yang sama](https://a0b066c2.ecschema-com.pages.dev/) melalui `ecschema.com`. Build dengan penjelasan clock dan suplai menghasilkan 74 halaman, 30 aset, dan fingerprint `e7945201fe32`.
- Sebanyak 39 skrip lolos pemeriksaan sintaks dan 105 tes otomatis lulus, termasuk regresi V1–V9, batas PWM 0% dan 100%, level input, suplai terputus, konflik dan korslet GPIO, ADC, penjadwalan `delay()`, batas runtime, serta skema penyimpanan.
- Runtime lokal adalah interpreter subset Arduino, dengan batas 12.000 karakter per sketch, 2.400 instruksi per pemanggilan terjadwal, buffer serial 4.096 karakter, dan hingga empat board per rangkaian. Setelah satu `loop()` selesai, loop berikutnya mulai 5 ms kemudian pada waktu simulasi. Keluaran memiliki resistansi 25 Ω. Ambang LOW dan HIGH model berada pada 30% dan 70% tegangan logika. ADC ESP32 adalah model edukatif 12 bit dengan skala penuh 3,1 V.
- Ketiga latihan dijalankan dalam dua bahasa pada desktop dan viewport HP 390 × 844 tanpa luapan horizontal halaman. QA mobile mencakup edit sketch, pengaturan probe lewat keyboard, penempatan kedua board, geser dan rotasi Uno, hapus ESP32, serta Undo/Redo. Kabel D2 dipilih dengan ketukan dan dilepas. Menekan tombol dengan kabel terlepas membuat D2 tetap 5 V dan LED padam. Menyambungkan ulang terminal dalam dua ketukan membuat D2 turun ke 0 V dan LED kembali menyala.
- Kesalahan sintaks pada baris 3 ditampilkan dan kontrol Ke baris menyorot deklarasi yang salah. Sketch tersimpan tetap valid saat draf gagal diterapkan. Loop tak berujung dihentikan oleh batas eksekusi. Reset dan perbaikan sketch memulihkan simulasi. Serial Monitor menampilkan waktu ON/OFF serta pembacaan ADC dan dapat dibersihkan.
- Skema 9 diuji lewat simpan/buka dan impor/ekspor kotak teks. Sketch 500 ms setelah dibuka dan diimpor tetap menghasilkan periode 1 s. JSON terpotong dan sketch tanpa `loop()` ditolak. Rangkaian catu daya skema 8 dari produksi V9 diimpor dan kembali membaca 11,997 V.
- Bagikan di lab dan di enam artikel, judul, deskripsi, canonical, `hreflang`, dan tautan ke latihan diverifikasi dalam kedua bahasa. Catu daya V9 tetap tersedia di katalog, dengan Arduino sebagai unggulan pertama. [Sitemap produksi](https://ecschema.com/sitemap.xml) memuat 70 URL, termasuk keenam artikel V10. Panel Analytics menampilkan dua pilihan dan tag belum dimuat sebelum pilihan diberikan dalam sesi QA. Penerimaan event ke laporan GA4 belum diperiksa.
- Console bersih saat simulasi desktop dan HP. Tampilan XML sitemap pada browser internal mencatat pesan animasi tanpa URL sumber. Struktur dan semua URL yang diharapkan terverifikasi.

| Pengukuran produksi | Hasil |
| --- | --- |
| [Arduino dengan tombol izin](https://ecschema.com/id/lab/?circuit=arduino-enabled-blink) · tombol ditekan | D2 0 V, D9 sekitar 4,7888 V saat HIGH, periode 500 ms, duty cycle 50% |
| Tombol dilepas saat D9 HIGH | D2 kembali 5 V. Sketch mencatat OFF dan D9 kembali 0 V setelah 5 ms waktu simulasi |
| Interval sketch diubah ke 500 ms | Periode 1 s, duty cycle 50% |
| [Arduino Uno ADC dan PWM](https://ecschema.com/id/lab/?circuit=arduino-adc-pwm) | A0 sekitar 2,50 V, ADC 511, PWM 490 Hz dengan duty cycle 49,804%. R2 dinaikkan dari 10 kΩ ke 20 kΩ memberi ADC 341 dan duty cycle 33,333% |
| [ESP32 GPIO, ADC, dan PWM](https://ecschema.com/id/lab/?circuit=esp32-gpio-adc-pwm) | GPIO34 sekitar 1,65 V, ADC 2180, PWM 1 kHz dengan duty cycle 53,333% saat tombol ditekan |
