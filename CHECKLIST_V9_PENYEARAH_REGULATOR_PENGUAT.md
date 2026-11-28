# Checklist ECSchema V9 Penyearah, Regulator Tegangan, dan Penguat

**Rilis produksi · 29 November 2026 WIB**

[Baseline rilis V8](CHECKLIST_V8_OP_AMP_555_LOGIKA.md) · [Prasyarat latihan adaptor 12 V](PRD_V2_MULTIMETER.md#2-komponen-saat-ini-dan-prasyarat-adaptor-12-v)

V9 memusatkan latihan pada **Catu daya DC 12 V**. Pengguna mengikuti tegangan dari sumber AC tegangan rendah, melewati jembatan dioda dan kapasitor filter, sampai ke regulator dan beban. Latihan pendukung mencakup penyearah setengah gelombang, penyearah gelombang penuh, dan dua konfigurasi penguat op-amp. Centang setiap butir setelah hasilnya terverifikasi.

## 0. Baseline dan konvensi pengukuran

- [x] Cocokkan produksi dengan rilis V8. Catat commit, fingerprint aset, hasil build, dan tes awal. Buka latihan 555 dengan sakelar izin dan periksa periode, duty cycle, serta respons kedua kanal.
- [x] Tetapkan rentang masukan dan satuan. Perluas rentang amplitudo generator dari 24 Vpp hingga sekurangnya 42,43 Vpp untuk fixture sinus 15 Vrms, 50 Hz, offset 0 V. Tampilkan satuan Vpp dengan jelas dan verifikasi kompatibilitas pengaturan generator versi lama.
- [x] Gunakan hasil solver untuk bentuk gelombang, riak, keadaan regulator, dan gain penguat. Untuk fixture penyearah, ambil nilai setelah dua siklus berturut-turut memberi puncak dan lembah yang berbeda paling banyak 0,02 V.
- [x] Tentukan titik referensi untuk tiap pengukuran. Pada catu daya, CH1 dan CH2 memakai DC−. Untuk melihat sinus sumber, ukur di antara dua terminal AC dalam pengukuran terpisah. Tandai pembacaan DMM pada sumber yang berubah sebagai tegangan sesaat.

## 1. Penyearah dan filter

- [x] Rakit contoh **Penyearah setengah gelombang** dengan satu dioda dan **Penyearah gelombang penuh** dengan jembatan empat dioda. Pakai dioda V4, beban, label AC dan DC, serta arah polaritas yang dapat dibaca di skema.
- [x] Uji polaritas keluaran serta dioda yang menghantar pada tiap setengah siklus. Balik kedua terminal sumber AC dan periksa bahwa polaritas keluaran jembatan tetap sama.
- [x] Verifikasi frekuensi keluaran dengan beban resistif. Untuk masukan 50 Hz, penyearah setengah gelombang memberi pulsa 50 Hz dan jembatan memberi pulsa 100 Hz.
- [x] Tambahkan kapasitor filter setelah jembatan. Uji pengisian awal, peluruhan di antara puncak, dan penurunan riak ketika kapasitansi dinaikkan. Sertakan resistansi seri sumber pada contoh untuk membatasi arus pengisian awal sesuai rentang model dioda.
- [x] Verifikasi kecukupan sampel pada puncak, lembah, dan interval pengisian kapasitor. Jalankan ulang fixture dengan sublangkah lebih kecil dan cocokkan hasil. Uji pemasangan probe dan kabel pada terminal jembatan di viewport HP.

## 2. Regulator linear 12 V

- [x] Tambahkan regulator linear 12 V dengan terminal **IN, GND, OUT**. Hubungkan ke alur penempatan, geser, rotasi, hapus, Undo/Redo, dan penyambungan dua terminal. Jaga identitas pin saat simbol berubah posisi.
- [x] Gunakan model edukatif dengan target keluaran 12 V, headroom 2 V, resistansi keluaran 0,10 Ω, dan batas arus 100 mA. Dalam dropout, target sebelum jatuh tegangan keluaran mengikuti `maks(0, V_IN − 2 V)`. Tetapkan rentang masukan model dan definisikan keluaran saat suplai hilang atau terbalik.
- [x] Hubungkan arus keluaran ke pembebanan sisi masukan. Gunakan `I_IN ≈ I_OUT` pada model awal dan hitung rugi daya dari `(V_IN − V_OUT) × I_OUT` pada arah kerja normal. Periksa neraca arus dan daya pada rangkaian berbeban.
- [x] Tampilkan **Regulasi**, **Dropout**, **Pembatas arus**, atau **Suplai tak valid** sesuai hasil solver. Tampilkan V_IN, V_OUT, arus keluaran, dan rugi daya di panel detail.
- [x] Uji regulasi dengan masukan DC stabil, ambang sekitar 14 V, dropout di bawah ambang, dan pembatas arus ketika beban diturunkan. Uji suplai hilang, keluaran korslet, polaritas terbalik, dan keluaran yang diberi tegangan dari sumber lain.
- [x] Uji transisi saat lembah riak melewati ambang. Rekam VIN minimum dan maksimum serta VOUT minimum dan maksimum. Pastikan status mengikuti waktu simulasi dan osiloskop dapat memperlihatkan bagian siklus yang memasuki dropout.

## 3. Rangkaian penguat op-amp

- [x] Buat contoh **Penguat inverting** dan **Penguat non-inverting** dengan op-amp V8. Untuk suplai tunggal 0–12 V, gunakan referensi 6 V yang dibuffer agar pembagi referensi stabil saat jaringan umpan balik dibebani.
- [x] Verifikasi gain inverting `−R_F/R_IN` dan gain non-inverting `1 + R_F/R_G`. Ukur rasio amplitudo atau Vpp setelah keluaran stabil. Uji pembacaan tetap mengikuti perubahan resistor umpan balik.
- [x] Bandingkan fase dengan osiloskop. Penguat inverting membalik fase sekitar 180° dan non-inverting mempertahankan fase pada frekuensi fixture. Ukur Δt dengan kursor atau bandingkan persilangan pada titik fase yang sepadan.
- [x] Naikkan amplitudo masukan untuk memperlihatkan clipping pada batas suplai. Uji bentuk gelombang pada kedua rel dan pulihkan penguatan linear dengan menurunkan amplitudo.
- [x] Uji beban keluaran, masukan mengambang, perubahan referensi, dan gangguan umpan balik. Pastikan komparator dan voltage follower V8 tetap berfungsi melalui tautan contoh yang sama.

## 4. Latihan utama dan angka acuan

**Catu daya DC 12 V** memakai sinus **15 Vrms, 50 Hz** yang mewakili keluaran sekunder transformator. Setel generator sekitar **42,43 Vpp** dengan offset 0 V. Hubungkan sumber melalui resistor seri **22 Ω** ke jembatan empat dioda. Pasang kapasitor **470 µF** pada sisi DC, regulator 12 V, dan beban **470 Ω**. Transformator punya penjadwalan tersendiri sesuai catatan roadmap.

1. Jalankan contoh dengan CH1 di masukan regulator dan CH2 di keluaran regulator. Gunakan referensi DC−, 5 ms/div, dan trigger CH1 tepi naik di sekitar 17,15 V untuk fixture 15 Vrms.
2. Tunggu bentuk gelombang stabil. Catat Vpp pada CH1 dan tegangan DC pada CH2 lewat DMM. Ganti kapasitor ke 940 µF lalu bandingkan riaknya setelah stabil.
3. Kembalikan kapasitor ke 470 µF. Ubah beban dari 470 Ω ke 150 Ω untuk melihat keluaran mulai mengikuti lembah riak. Sesuaikan level trigger ke tengah ayunan CH1 setelah mengubah beban.

| Fixture | Kondisi uji | Target model |
| --- | --- | --- |
| Setengah gelombang | Sumber 15 Vrms, 50 Hz, seri 22 Ω, beban 1 kΩ | Puncak sekitar 20,07 V, pulsa 50 Hz |
| Jembatan gelombang penuh | Sumber dan beban yang sama | Puncak sekitar 19,38 V, pulsa 100 Hz |
| Catu daya dalam regulasi | 15 Vrms, 470 µF, beban 470 Ω | VIN sekitar 16,97–17,35 V, riak sekitar 0,38 Vpp. VOUT sekitar 12,00 V, arus beban sekitar 25,5 mA |
| Filter lebih besar | Kapasitor 940 µF dengan beban yang sama | Riak VIN sekitar 0,19 Vpp, VOUT sekitar 12,00 V |
| Dropout sebagian siklus | 15 Vrms, 470 µF, beban 150 Ω | VIN melintasi 14 V dan VOUT bergerak sekitar 11,69–11,99 V |
| Masukan AC diturunkan | 12 Vrms, 470 µF, beban 470 Ω | VIN sekitar 13,05–13,39 V. Regulator berada dalam dropout dan VOUT sekitar 11,04–11,39 V |
| Pembatas arus | Masukan DC 18 V dan beban 100 Ω | Arus keluaran sekitar 100 mA dan VOUT sekitar 10,00 V |
| Penguat inverting | Sinyal 1 Vpp, 10 Hz, offset 6 V, `R_IN = 10 kΩ`, `R_F = 20 kΩ` | Keluaran sekitar 2 Vpp dengan fase terbalik sekitar 180° |
| Penguat non-inverting | Sinyal yang sama, `R_G = 10 kΩ`, `R_F = 20 kΩ` | Keluaran sekitar 3 Vpp dengan fase yang sama. Pada masukan 6 Vpp, keluaran terpotong di sekitar 0 dan 12 V |

Angka di tabel berasal dari model dioda dengan jatuh tegangan 0,7 V dan resistansi aktif 0,05 Ω per dioda, serta parameter regulator di bagian 2. Target riak dan dropout dihitung untuk siklus stabil.

- [x] Jadikan **Catu daya DC 12 V** contoh utama di katalog. Sediakan rangkaian, beban, probe, dan skala awal siap jalan.
- [x] Tampilkan Vmin, Vmax, dan Vpp pada osiloskop untuk membandingkan masukan dan keluaran regulator. Sediakan pembacaan tegangan sesaat pada DMM dan label titik pengukuran yang jelas. Gunakan siklus penuh untuk pengukuran riak dan tampilkan status jika sampel belum cukup.
- [x] Jalankan fixture otomatis dan QA browser. Gunakan toleransi awal ±0,10 V untuk puncak penyearah dan batas VIN/VOUT saat dropout, ±0,05 V untuk regulasi dan riak, ±2% untuk frekuensi dan gain, ±5° untuk fase, serta ±2 mA untuk pembatas arus.
- [x] Verifikasi bahwa perubahan kapasitor, beban, atau amplitudo sumber memperbarui hasil pengukuran. Uji Jalankan, Jeda, Langkah, dan Ulang dari 0 V saat kapasitor dipakai.
- [x] Sediakan empat contoh pendukung siap ukur. Tautkan penyearah setengah dan gelombang penuh ke catu daya. Tautkan latihan penguat ke komparator dan voltage follower V8 untuk konteks model op-amp.
- [x] Terbitkan artikel Bahasa Indonesia dan Inggris untuk kelima contoh. Pada artikel catu daya, jelaskan cara menelusuri riak dan dropout serta membandingkan tegangan sebelum dan sesudah regulator.

## 5. Penyimpanan, regresi, dan QA

- [x] Simpan regulator dan pengaturan generator yang diperbarui beserta posisi, kabel, DMM, dan osiloskop. Uji simpan/buka, impor/ekspor lewat kotak teks, serta migrasi JSON versi 1–7. Ulangi satu pengukuran setelah membuka rangkaian tersimpan.
- [x] Jalankan regresi rangkaian DC, lima mode DMM, misi V3–V4, kapasitor V5, generator dan osiloskop V6, induktor dan driver relai V7, serta op-amp, IC 555, dan gerbang logika V8.
- [x] Uji kelima latihan dalam kedua bahasa di browser internal pada desktop dan viewport HP 390 × 844. Periksa pemilihan terminal, pemasangan ulang kabel, pengaturan skala, perubahan beban, trigger, akses keyboard, serta console. Gunakan kotak teks untuk QA JSON.
- [x] Jalankan pemeriksaan sintaks, tes otomatis, dan build. Catat hasil ukur, toleransi akhir, versi skema, jumlah halaman, fingerprint aset, dan batas model.

## 6. Publikasi dan rilis

- [x] Verifikasi tautan langsung dan tombol Bagikan di lab dan artikel untuk semua latihan V9. Pastikan catu daya 12 V mudah ditemukan di katalog.
- [x] Cocokkan judul, deskripsi, canonical, `hreflang`, dan sitemap. Periksa panel persetujuan Analytics di produksi dan catat cakupan verifikasinya.
- [x] Deploy preview Cloudflare Pages dan cocokkan commit serta aset. Uji alur catu daya dari regulasi hingga dropout di preview. Verifikasi clipping penguat pada build yang sama di domain resmi setelah browser memberi peringatan pada domain preview.
- [x] Setelah implementasi dan deploy diotorisasi, promosikan commit yang lulus preview. Verifikasi kelima latihan pada `ecschema.com` dan catat angka aktual, commit, tautan, serta bukti rilis.

## Bukti

- Baseline V8 terverifikasi pada commit [`ac5b8eb`](https://github.com/andiwijaya/ecschema.com/commit/ac5b8eb01afcec6e18f05062832eefae5c34f1c9) dan aset `bf6dae8a1726`. Sebanyak 90 tes baseline lulus. Di browser, kedua kanal membaca 720,873 ms dan duty cycle 54,808%. Setelah izin dimatikan, CH1 tetap berosilasi pada 12 Vpp dan CH2 bertahan LOW pada 0 Vpp.
- Commit aplikasi V9 [`a7efa5a`](https://github.com/andiwijaya/ecschema.com/commit/a7efa5a7101b532e4785f826b65d3182e8215415) menghasilkan 68 halaman HTML dan 27 aset dengan fingerprint `991b88071f67`. Sebanyak 35 skrip lolos pemeriksaan sintaks dan 97 tes otomatis lulus, termasuk regresi V1–V8. Toleransi pengujian mengikuti tabel acuan. Pengujian solver mencakup perbandingan sublangkah, arah konduksi jembatan, ambang regulator, korslet, batas arus, arus balik, fase penguat, dan kompatibilitas rangkaian lama.
- [Deploy preview Cloudflare](https://3c617bdf.ecschema-com.pages.dev/id/lab/?circuit=power-supply-12v) sukses dan [deploy produksi Cloudflare](https://3b4ccf19.ecschema-com.pages.dev/) membawa commit aplikasi dan fingerprint yang sama. Alur catu daya hingga dropout diuji di preview. Peringatan domain preview dari browser menghentikan navigasi berikutnya. Pengujian clipping dan rangkaian lengkap diteruskan pada build yang sama di `ecschema.com`.
- Kelima latihan berjalan di desktop dan viewport HP 390 × 844 dalam Bahasa Indonesia dan Inggris. Di HP, probe dapat dipindah antara AC dan titik regulator, kabel dipilih lewat keyboard dan dipasang kembali dengan dua ketukan, serta penempatan, geser, rotasi, hapus, Undo/Redo, level trigger, dan skala osiloskop terverifikasi. DMM membaca VOUT sesaat 11,992 V pada fixture 150 Ω.
- JSON skema 8 menyimpan regulator, generator, kabel, dan probe. Rangkaian beban 150 Ω yang dibuka kembali dari penyimpanan lokal dan dari impor teks kembali membaca VOUT minimum 11,687 V. Ekspor skema 7 dari produksi V8 berhasil diimpor lewat kotak teks dan 555 kembali membaca duty cycle 54,808%. Tes otomatis mencakup pembukaan format lama. Fixture simpan lokal dibuat untuk QA dan dibersihkan setelah diuji.
- Bagikan di lab dan artikel, tautan ke lab, judul, deskripsi, canonical, dan `hreflang` terverifikasi untuk kelima latihan dan sepuluh artikel. [Sitemap produksi](https://ecschema.com/sitemap.xml) berisi 64 URL termasuk sepuluh artikel V9. Katalog menampilkan catu daya 12 V sebagai contoh unggulan pertama. Panel persetujuan Google Analytics menampilkan kedua pilihan, dan skrip GA4 belum dimuat dalam sesi QA sebelum pemberian izin. Penerimaan event di laporan GA4 belum diperiksa.
- Console bersih selama pengukuran kelima latihan dan pada tab baru yang menjalankan catu daya. Tampilan XML sitemap pada browser internal mencatat satu error animasi tanpa URL sumber. Pemeriksaan struktur XML dan seluruh URL V9 lulus.

| Pengukuran | Hasil di browser internal |
| --- | --- |
| [Catu daya DC 12 V](https://ecschema.com/id/lab/?circuit=power-supply-12v), 470 µF dan 470 Ω | VIN 16,978–17,353 V, riak 0,375 Vpp pada 100 Hz. VOUT 11,997 V, arus 25,526 mA |
| Kapasitor 940 µF | Riak 0,187 Vpp, VOUT 11,997 V |
| Beban 150 Ω | VIN 13,695–14,653 V, VOUT 11,687–11,992 V dalam satu siklus |
| Masukan diturunkan ke 12 Vrms | Status Dropout, VIN 13,041–13,385 V, VOUT 11,038–11,383 V |
| [Penyearah setengah gelombang](https://ecschema.com/id/lab/?circuit=rectifier-half-wave) | 50 Hz, puncak 20,071 V |
| [Penyearah gelombang penuh](https://ecschema.com/id/lab/?circuit=rectifier-full-wave) | 100 Hz, puncak 19,385 V |
| [Penguat inverting](https://ecschema.com/id/lab/?circuit=opamp-inverting) | Masukan 1 Vpp, keluaran 2 Vpp pada 10 Hz. Fase berbalik sekitar 180° pada fixture solver |
| [Penguat non-inverting](https://ecschema.com/id/lab/?circuit=opamp-non-inverting) | Masukan 1 Vpp memberi keluaran 3 Vpp. Masukan 6 Vpp menghasilkan clipping 0–12 V. Keluaran kembali ke 3 Vpp setelah masukan dipulihkan |

Generator menerima 0,1–48 Vpp. Pada latihan catu daya, generator 15 Vrms merepresentasikan sekunder transformator. Regulator adalah model edukatif dengan batas masukan 24 V, headroom 2 V, dan pembatas 100 mA. Panel regulator dan DMM membaca nilai sesaat. Vmin, Vmax, dan Vpp diukur pada siklus yang telah direkam osiloskop.
