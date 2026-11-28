# Checklist ECSchema V10 Arduino Uno, ESP32, dan editor sketch

**Rencana implementasi · 29 November 2026 WIB**

[Baseline rilis V9](CHECKLIST_V9_PENYEARAH_REGULATOR_PENGUAT.md) · [Latihan LED dengan sakelar izin V8](CHECKLIST_V8_OP_AMP_555_LOGIKA.md)

V10 menghubungkan sketch yang dapat diedit dengan rangkaian virtual. Latihan utama **LED berkedip dengan Arduino dan tombol izin** memakai rangkaian siap jalan. Pengguna membaca tombol lewat GPIO, mengubah interval di sketch, dan memeriksa hasilnya pada LED, osiloskop, dan Serial Monitor. Centang setiap butir setelah hasilnya terverifikasi.

## 0. Baseline dan cakupan

- [ ] Cocokkan produksi dengan rilis V9. Catat commit, fingerprint aset, dan hasil tes awal. Jalankan catu daya 12 V dan latihan 555 dengan sakelar izin sebagai pembanding perilaku lab.
- [ ] Gunakan **Arduino Uno R3** dan **ESP32-DevKitC V4 dengan ESP32-WROOM-32E** sebagai varian referensi. Tetapkan pin yang didukung, alias pin di sketch, fungsi tiap pin, dan model suplai USB virtual. Gunakan simbol skematik dan GND bersama dengan instrumen lab. [Arduino Uno R3](https://docs.arduino.cc/hardware/uno-rev3/) · [ESP32-DevKitC V4](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32/esp32-devkitc/user_guide.html)
- [ ] Buktikan alur minimum di browser dari sketch yang dapat diedit ke pembacaan tombol, keluaran GPIO, dan Serial Monitor pada kedua board. Pilih runtime lokal berdasarkan hasil uji tersebut. Dokumentasikan sintaks, API, batas eksekusi, serta cara runtime menangani fitur di luar cakupannya.
- [ ] Tetapkan model edukatif untuk GPIO, PWM, dan ADC. Cantumkan rentang tegangan, kemampuan pin, resolusi ADC, model pembebanan output, serta asumsi clock dan suplai pada artikel dan bantuan lab.

## 1. Board dan koneksi listrik

- [ ] Tambahkan Arduino Uno R3 dengan logika 5 V. Gunakan D2 sebagai input tombol, D9 sebagai keluaran LED dan PWM pada fixture terpisah, dan A0 sebagai input analog. Pastikan pin yang ditampilkan mengikuti pinout dan alias di sketch memilih terminal yang sama. [Pinout resmi Uno R3](https://docs.arduino.cc/static/c57a658e0f7afad334f6f73e82dfd83d/A000066-full-pinout.pdf)
- [ ] Tambahkan ESP32 dengan logika 3,3 V. Pakai GPIO23 untuk tombol, GPIO18 untuk LED atau PWM, dan GPIO34 untuk ADC1. Tandai GPIO34 sebagai input dan periksa diagnostik jika sketch memperlakukannya sebagai output atau meminta pull-up internal. [Panduan pin ESP32-DevKitC V4](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32/esp32-devkitc/user_guide.html)
- [ ] Hubungkan kedua board ke alur penempatan, geser, rotasi, hapus, Undo/Redo, penyambungan dua terminal, dan pelepasan kabel. Pertahankan identitas pin dan keterbacaan label saat board bergeser atau berputar.
- [ ] Implementasikan `INPUT`, `INPUT_PULLUP`, dan `OUTPUT` sesuai kemampuan pin. Pastikan pembacaan berasal dari tegangan terminal hasil solver. Uji input mengambang, ambang HIGH/LOW, pull-up yang ditarik ke GND, dan transisi dari input ke output.
- [ ] Buat keluaran GPIO menggerakkan rangkaian lewat solver. Uji LED berbeban, keluaran yang saling melawan, korslet, suplai virtual yang dimatikan, serta masukan di atas batas tegangan ESP32. Sertakan pesan dengan nama board dan pin yang terlibat.
- [ ] Uji PWM sebagai pulsa yang dapat dibaca osiloskop. Rekam tepi pulsa pada waktu simulasi, termasuk pulsa di antara dua pembaruan layar. Uji duty cycle 0%, sekitar 25%, sekitar 50%, dan 100% dengan pasangan pin dan API yang didokumentasikan.
- [ ] Uji ADC Uno pada A0 dengan resolusi 10 bit dan referensi bawaan 5 V. Uji ADC ESP32 pada GPIO34 dengan resolusi 12 bit dan rentang ukur sesuai atenuasi model yang dipilih. Periksa pembacaan pada beberapa tegangan stabil, saturasi, dan masukan mengambang. Bandingkan tegangan dengan DMM dan jelaskan bahwa angka ADC berasal dari kuantisasi model edukatif. [Referensi ADC Uno](https://docs.arduino.cc/tutorials/uno-rev3/AnalogInput/) · [API ADC Arduino-ESP32](https://docs.espressif.com/projects/arduino-esp32/en/latest/api/adc.html)

## 2. Editor sketch, runtime, dan Serial Monitor

- [ ] Sediakan editor yang dapat dipakai pada desktop dan HP. Tampilkan board tujuan, contoh kode awal, indikator perubahan, dan tautan referensi API. Hubungkan pesan kesalahan dengan baris kode bila lokasinya tersedia.
- [ ] Jalankan `setup()` sekali per reset dan `loop()` berulang. Dukung tipe, variabel, operasi, fungsi, dan percabangan yang diperlukan latihan serta API dasar `pinMode`, `digitalRead`, `digitalWrite`, `millis`, `delay`, `analogRead`, dan keluaran serial. Tetapkan API PWM untuk masing-masing board dan contoh pemakaiannya. [Referensi PWM ESP32](https://docs.espressif.com/projects/arduino-esp32/en/latest/api/ledc.html)
- [ ] Satukan clock sketch dengan clock rangkaian. Uji Jalankan, Jeda, Langkah, dan Reset. Saat dijeda, `millis()`, jadwal pulsa, dan osiloskop ikut berhenti. Reset mengulang `setup()` dan mengosongkan riwayat pengukuran lama.
- [ ] Terapkan sketch baru setelah validasi berhasil. Mulai ulang sketch dan akuisisi pada waktu nol. Jika validasi gagal, pertahankan isi editor dan tampilkan kesalahan tanpa menerapkan sebagian perubahan pin.
- [ ] Jalankan kode pengguna dalam runtime terisolasi. Batasi waktu eksekusi, jumlah operasi, dan buffer serial. Uji loop tak berujung, kesalahan sintaks, API di luar cakupan, dan spam serial. Pastikan penghentian dan reset tetap dapat digunakan saat sketch bermasalah.
- [ ] Sediakan Serial Monitor lokal untuk `Serial.begin()`, `Serial.print()`, dan `Serial.println()`. Uji urutan log, pemisah baris, tombol Bersihkan, navigasi keyboard, dan pembacaan status saat sketch dijeda atau di-reset.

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

- [ ] Jadikan latihan utama contoh unggulan dengan rangkaian, sketch, probe, skala, dan panduan siap jalan. Pakai `millis()` agar sketch bisa memeriksa tombol selama menghitung interval. Tampilkan petunjuk tekan dan lepas yang dapat dioperasikan dengan sentuhan dan keyboard.
- [ ] Verifikasi bahwa tombol mengubah tegangan D2 melalui rangkaian dan sketch membaca pin tersebut. Lepas kabel D2 ke tombol, ulangi percobaan, lalu pasang kembali untuk memulihkan perilakunya.
- [ ] Ukur periode dan duty cycle pada siklus penuh. Gunakan toleransi awal ±2% untuk periode dan ±2 poin persentase untuk duty cycle. Cocokkan pengukuran ketika simulasi berjalan kontinu, dilangkahkan, serta sesudah jeda dan reset.
- [ ] Ubah interval menjadi 500 ms dan periksa periode baru. Masukkan satu kesalahan sintaks, periksa pesan di editor, pulihkan sketch, lalu ulangi pengukuran. Pastikan Serial Monitor mencatat perubahan izin sesuai waktu simulasi.
- [ ] Tambahkan latihan pendukung Arduino dengan pembacaan analog dan PWM, serta latihan ESP32 yang menguji GPIO, PWM, dan ADC. Sediakan sketch awal yang dapat diedit, konfigurasi probe, dan hasil ukur acuan untuk masing-masing latihan.
- [ ] Terbitkan artikel Bahasa Indonesia dan Inggris untuk latihan utama dan latihan pendukung. Jelaskan input pull-up, hubungan interval dengan periode, cara membaca dua kanal osiloskop, dan perbedaan level logika kedua board. Tautkan latihan utama ke latihan 555 V8.

## 4. Penyimpanan, regresi, dan QA

- [ ] Simpan board, ikatan sketch, teks kode, posisi, kabel, dan konfigurasi instrumen. Saat rangkaian dibuka kembali, mulai sesi simulasi dari waktu nol. Verifikasi versi JSON baru dan pembukaan rangkaian lama hingga skema 8.
- [ ] Uji simpan/buka lokal dan impor/ekspor JSON lewat kotak teks. Ubah interval menjadi 500 ms, simpan, buka ulang, lalu periksa periode 1 s. Uji JSON rusak dan sketch yang terimpor dengan sintaks keliru tanpa kehilangan pekerjaan yang sedang dibuka.
- [ ] Jalankan regresi V1–V9. Utamakan mode DMM, pengukuran osiloskop, peristiwa transien, misi troubleshooting, latihan 555, dan catu daya 12 V. Pastikan rangkaian lama tetap dapat dijalankan melalui tautan sebelumnya.
- [ ] Uji lab dalam Bahasa Indonesia dan Inggris pada desktop dan viewport HP **390 × 844** di browser internal. Periksa keterbacaan pin, fokus keyboard, tekan/lepas tombol, edit sketch, pasang/lepas kabel, pengaturan probe, Serial Monitor, dan console. Gunakan kotak teks untuk pengujian JSON.
- [ ] Jalankan pemeriksaan sintaks, tes otomatis runtime dan solver, serta build. Catat format JSON, fixture GPIO/PWM/ADC, hasil ukur, batas model, jumlah halaman, dan fingerprint aset.

## 5. Publikasi dan rilis

- [ ] Verifikasi tautan langsung dan tombol Bagikan untuk latihan dan artikel V10. Pastikan tautan membuka contoh yang sesuai dan judul, deskripsi, canonical, `hreflang`, serta sitemap benar dalam kedua bahasa.
- [ ] Periksa panel persetujuan Google Analytics dan perilaku tag sebelum persetujuan di produksi. Catat cakupan verifikasi Analytics.
- [ ] Deploy preview Cloudflare Pages pada tahap implementasi. Cocokkan commit dan fingerprint. Ulangi alur utama dari tombol dilepas hingga periode baru setelah sketch diedit. Lakukan smoke test untuk GPIO, PWM, dan ADC pada kedua board.
- [ ] Setelah implementasi dan deploy diotorisasi, promosikan build yang lulus preview. Verifikasi latihan utama serta latihan pendukung di `ecschema.com`. Isi bagian bukti dan centang butir setelah hasilnya terverifikasi.

## Bukti

- Baseline rujukan V9 memakai commit produksi [`c9a4455`](https://github.com/andiwijaya/ecschema.com/commit/c9a44557483defe6b35299ceaabb917416b7a149), fingerprint `991b88071f67`, dan 97 tes lulus menurut catatan rilis.
- Hasil tes, pengukuran, dan tautan deploy V10 diisi pada tahap implementasi.
