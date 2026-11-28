# Checklist ECSchema V6 Osiloskop dan Generator Sinyal

**Siap diimplementasikan · 28 November 2026 WIB**

[Baseline rilis V5](CHECKLIST_V5_KAPASITOR_TRANSIEN.md) · [Roadmap instrumen](PRD_V2_MULTIMETER.md#2-komponen-saat-ini-dan-prasyarat-adaptor-12-v)

V6 menambahkan generator sinyal ke lab bebas dan osiloskop dua kanal untuk mengukur tegangan terhadap waktu. Tiga latihan siap jalan mencakup bentuk gelombang dasar, pulsa kotak pada rangkaian RC, serta perbandingan amplitudo dan fase pada filter RC. Centang setiap butir setelah hasilnya terverifikasi.

## 0. Baseline dan parameter rilis

- [ ] Cocokkan produksi dengan V5. Catat commit, aset aktif, hasil build, dan tes otomatis sebelum perubahan.
- [ ] Tetapkan dan dokumentasikan rentang frekuensi, amplitudo Vpp, offset DC, duty cycle, Time/div, dan Volt/div. Pastikan rentang mencakup semua fixture di bagian 4 dan setiap pengaturan punya satuan yang terlihat.
- [ ] Jadikan keluaran solver sebagai sumber data osiloskop. Tetapkan toleransi hasil ukur dan aturan kecukupan sampel sebelum mengunci tes regresi.

## 1. Generator sinyal

- [ ] Tambahkan **Generator sinyal** sebagai sumber tegangan dengan terminal keluaran dan referensi. Uji penempatan, rotasi, kabel, penghapusan, dan Undo/Redo. Wariskan identitas terminal ketika komponen digeser atau diputar.
- [ ] Sediakan bentuk **sinus**, **kotak**, dan **segitiga**. Hitung tegangan dari waktu simulasi dengan titik awal gelombang yang konsisten. Uji satu periode penuh, pergantian periode, dan batas antarsegmen.
- [ ] Sediakan pengaturan frekuensi dalam Hz, amplitudo dalam Vpp, dan offset dalam V. Verifikasi bahwa rentang tegangan ideal berjalan dari `offset − Vpp/2` sampai `offset + Vpp/2`.
- [ ] Aktifkan pengaturan duty cycle untuk gelombang kotak. Verifikasi proporsi waktu level tinggi, termasuk nilai 25% dan 50%. Tampilkan pesan validasi untuk frekuensi, amplitudo, offset, dan duty cycle di luar rentang yang didukung.
- [ ] Uji perubahan pengaturan saat simulasi berjalan dan dijeda. Dokumentasikan kapan pengaturan baru berlaku, posisi fase sesudah perubahan, dan kondisi generator saat percobaan diulang dari waktu 0.

## 2. Solver dan pengambilan sampel

- [ ] Terapkan generator sebagai sumber tegangan yang berubah di dalam solver, termasuk saat dibebani resistor, kapasitor, atau dioda. Uji konflik dan korslet antara sumber ideal dengan status yang jelas.
- [ ] Hubungkan generator, kapasitor, dan pengukuran ke waktu simulasi yang sama. Uji Jalankan, Jeda, Langkah, dan Ulang. Rangkaian berisi generator mendapat kontrol waktu meski tanpa kapasitor.
- [ ] Sesuaikan sublangkah solver dan jumlah sampel per periode dengan frekuensi yang didukung. Verifikasi frekuensi serta bentuk gelombang mendekati batas rentang dan pada beberapa skala waktu. Tampilkan status data kurang ketika pengukuran tidak bisa dipercaya.
- [ ] Tangani tepi pulsa kotak pada waktu transisinya. Uji bahwa tegangan generator berubah tepat di tepi, sedangkan tegangan kapasitor pada rangkaian RC berubah kontinu. Lanjutkan solusi dari kondisi kapasitor terakhir ketika timbul tepi berikutnya.
- [ ] Batasi riwayat sampel dan perbarui tampilan agar interaksi tetap responsif. Uji bahwa CH1 dan CH2 memakai cap waktu yang sama, termasuk setelah jeda, perubahan skala, atau perubahan sambungan.

## 3. Osiloskop dua kanal

- [ ] Tambahkan **CH1**, **CH2**, dan satu probe referensi bersama. Tampilkan titik yang terpasang dan sediakan pelepasan tiap probe. Ukur selisih tegangan titik kanal terhadap referensi tanpa membebani rangkaian yang disimulasikan.
- [ ] Tampilkan kedua kurva dengan label yang bisa dibedakan pada satu sumbu waktu. Sediakan **Time/div** untuk tampilan waktu dan **Volt/div** per kanal. Pastikan perubahan skala mempertahankan nilai baca dan satuan pengukuran.
- [ ] Sediakan sumber trigger dari CH1 atau CH2, level dalam volt, dan pilihan tepi naik atau turun. Verifikasi bahwa persilangan yang memenuhi syarat mengunci posisi gelombang di layar. Tampilkan posisi trigger pada sumbu waktu.
- [ ] Tampilkan status ketika trigger belum tercapai, probe belum lengkap, atau potensial terhadap referensi belum terdefinisi. Jika jejak terakhir masih ditampilkan saat menunggu trigger, beri penanda bahwa jejak itu berasal dari pengambilan sebelumnya.
- [ ] Tampilkan **Vpp, periode, dan frekuensi** per kanal berdasarkan sampel yang mencukupi. Verifikasi pengukuran terhadap kondisi stabil dan sinyal dengan offset. Tampilkan status data kurang bila jendela belum mencakup siklus yang dibutuhkan.
- [ ] Sediakan dua kursor waktu dan pembacaan **Δt**. Verifikasi posisi dan satuannya saat Time/div berubah. Uji pemasangan probe, pengaturan trigger, dan pemindahan kursor dengan keyboard serta viewport HP.

## 4. Contoh dan angka acuan

Gunakan `R = 1 kΩ` dan `C = 100 µF` untuk contoh RC. Konstanta waktunya 0,10 s, sehingga frekuensi potong sekitar 1,59 Hz. CH1 mengukur keluaran generator. CH2 mengukur tegangan kapasitor terhadap referensi yang sama. Nilai sinus di bawah diukur setelah amplitudo CH2 stabil.

| Fixture | Pengaturan | Target |
| --- | --- | --- |
| Generator ke CH1 | Sinus 10 Hz, 4 Vpp, offset +1 V | Minimum −1 V, maksimum +3 V, periode 100 ms, frekuensi 10 Hz |
| Pulsa ke rangkaian RC | Kotak 1 Hz, 4 Vpp, offset +2 V, duty cycle 50%, C mulai dari 0 V | CH1 berganti antara 0 V dan 4 V. CH2 sekitar 3,973 V pada akhir fase tinggi pertama (0,5 s), lalu 1,462 V pada 0,6 s |
| Filter RC di bawah frekuensi potong | Sinus 1 Hz, 4 Vpp, offset 0 V | CH2 sekitar 3,387 Vpp. CH2 tertinggal sekitar 32,1° atau 89,3 ms |
| Filter RC dekat frekuensi potong | Sinus 1,59 Hz, 4 Vpp, offset 0 V | CH2 sekitar 2,830 Vpp. CH2 tertinggal sekitar 45,0° atau 78,6 ms |
| Filter RC di atas frekuensi potong | Sinus 10 Hz, 4 Vpp, offset 0 V | CH2 sekitar 0,629 Vpp. CH2 tertinggal sekitar 81,0° atau 22,5 ms |

- [ ] Buat contoh **Gelombang dasar** dengan generator, referensi, dan CH1 siap pakai. Sertakan latihan mengganti bentuk gelombang, offset, dan trigger.
- [ ] Buat contoh **Pulsa kotak pada RC** dengan dua kanal siap pakai. Verifikasi level tinggi dan rendah serta pengisian dan pengosongan yang berulang. Ubah duty cycle dan amati perubahan durasi isi dan kosongkan.
- [ ] Buat contoh **Filter RC** dengan dua kanal siap pakai. Gunakan skala tegangan yang sama saat membandingkan amplitudo. Gunakan titik fase yang sepadan pada kedua sinus untuk mengukur Δt. Verifikasi bahwa amplitudo CH2 turun saat frekuensi naik.
- [ ] Jadikan tabel sebagai acuan tes otomatis dan QA browser. Gunakan toleransi awal ±0,05 V, ±1% untuk periode dan frekuensi, dan ±3° untuk fase atau selisih waktu ekuivalennya. Catat toleransi akhir dan cara mendeteksi kondisi stabil sebelum mengunci tes.

## 5. Penyimpanan dan regresi V1–V5

- [ ] Simpan konfigurasi generator, posisi probe, skala, pengaturan trigger, dan kursor yang relevan bersama rangkaian. Uji ekspor, impor, serta simpan dan buka ulang. Percobaan yang dibuka mulai pada waktu 0 dengan pengaturan yang dipulihkan.
- [ ] Uji pemulihan JSON versi 1–4 dan penyimpanan lokal lama. Pakai fixture dan input teks untuk memeriksa skema baru dan kompatibilitas versi sebelumnya.
- [ ] Jalankan kembali contoh DC, lima mode DMM, dan misi V3–V4. Uji bahwa nilai pengukuran dan kemajuan misi tetap valid. Dokumentasikan arti pembacaan DMM DC ketika sumber berubah terhadap waktu.
- [ ] Jalankan regresi V5 untuk alur **Isi / Kosongkan**, tegangan yang tersimpan ketika jalur terbuka, grafik kapasitor, dan LED yang meredup. Ulangi angka referensi V5 untuk memverifikasi perubahan langkah waktu.
- [ ] Uji ketiga contoh V6 dalam Bahasa Indonesia dan Inggris pada desktop dan viewport HP di browser internal. Periksa probe, skala, trigger, kursor, console, dan antarmuka sempit. Jalankan alur QA tanpa dialog unggah atau unduh.

## 6. QA publikasi dan rilis

- [ ] Jalankan tes otomatis, pemeriksaan sintaks, dan build. Catat contoh yang dipakai, hasil ukur aktual, viewport, serta batas model dan pengujian.
- [ ] Periksa tautan langsung ke tiga contoh dan tombol Bagikan pada lab serta artikel. Verifikasi metadata kanonis, `hreflang`, sitemap, dan pilihan persetujuan Analytics yang berlaku di produksi.
- [ ] Deploy preview Cloudflare Pages dan cocokkan commit serta aset. Ulangi pengukuran dua kanal, penguncian trigger, dan latihan filter RC. Perbaiki temuan dan uji ulang sebelum promosi.
- [ ] Setelah rilis diotorisasi, promosikan commit yang lulus preview lewat GitHub dan Cloudflare Pages. Verifikasi ketiga contoh di `ecschema.com`, lalu catat commit, tautan produksi, dan bukti hasil ukur.

## Bukti

- 28 November 2026 WIB. Cakupan V6 dan target fixture ditetapkan untuk tahap implementasi.
