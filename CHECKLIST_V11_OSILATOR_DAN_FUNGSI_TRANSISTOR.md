# Checklist ECSchema V11 Osilator dan fungsi transistor diskret

**Rilis produksi · 29 November 2026 WIB**

[Baseline rilis V10](CHECKLIST_V10_ARDUINO_ESP32_SKETCH.md) · [Model transistor V4](CHECKLIST_V4_SEMIKONDUKTOR.md) · [Transien kapasitor V5](CHECKLIST_V5_KAPASITOR_TRANSIEN.md) · [Osiloskop V6](CHECKLIST_V6_OSILOSKOP_GENERATOR.md)

Latihan utama V11 adalah **Osilator dua transistor**. Dua BJT NPN, dua jaringan RC yang disilangkan, dan dua LED memperlihatkan bagaimana energi dari catu DC menghasilkan kedipan berulang. Latihan pendukung mencakup penguat, sakelar, gerbang logika, buffer, pengatur arus, regulator transistor dan Zener, pengubah level logika, latch, serta Schmitt trigger. Centang setiap butir setelah hasilnya terverifikasi.

## 0. Baseline dan model

- [x] Cocokkan produksi dengan rilis V10. Catat commit, fingerprint, dan hasil tes awal. Jalankan contoh NPN, latihan 555, catu daya 12 V, dan Arduino dengan tombol izin sebagai pembanding.
- [x] Reproduksi kegagalan konvergensi pada fixture NPN–RC di bawah. Simpan konfigurasi rangkaian, waktu kegagalan, kondisi kedua kapasitor, dan diagnostik solver sebagai fixture regresi.
- [x] Gunakan model BJT dan LED yang sudah ada sebagai awal. Periksa perilaku cut-off, aktif, dan saturasi di sekitar perpindahan keadaan. Catat persamaan, parameter, rentang arus, serta batas model untuk bias balik basis–emitor. Pilih rail nominal **5 V** untuk latihan utama dan validasi tegangan minimum basis pada semua kombinasi uji kapasitor. [Contoh batas bias balik 2N3904 dari onsemi](https://www.onsemi.com/pdf/datasheet/2n3904-d.pdf)
- [x] Sediakan sumber DC yang bisa disetel untuk fixture 5 V dan 3,3 V. Pertahankan nilai bawaan 12 V untuk contoh dan data lama. Uji polaritas, perubahan tegangan, konflik antarsumber, pengukuran DMM, serta simpan/buka nilai sumber.
- [x] Tambahkan model dioda Zener untuk latihan regulator. Verifikasi konduksi maju dan balik, hubungan tegangan dengan arus di sekitar tegangan nominal, serta diagnostik batas arus atau daya model. Hubungkan ke simbol, pemasangan probe, rotasi, dan penyimpanan.

## 1. Latihan utama osilator dua transistor

Gunakan **Q1 dan Q2 NPN**, masing-masing dengan emitor ke GND, resistor kolektor **2,2 kΩ** ke 5 V, dan resistor bias basis **33 kΩ** ke 5 V. Tambahkan satu cabang LED dan resistor seri **1 kΩ** dari rail ke masing-masing kolektor. Hubungkan **C1 10 µF** dari kolektor Q1 ke basis Q2 dan **C2 10 µF** dari kolektor Q2 ke basis Q1. [Referensi topologi astabil BJT dari Analog Devices](https://ez.analog.com/adiacademy/university-program/a/studentzone-articles/transistor-circuits/SA1059/adalm2000-activity-bjt-multivibrators)

1. Buka contoh siap jalan. CH1 terpasang di kolektor Q1 dan CH2 di kolektor Q2 dengan referensi GND. Gunakan skala awal **200 ms/div**, **2 V/div**, dan trigger tepi naik CH1 sekitar **2,5 V**.
2. Mulai dengan sakelar pemicu tertutup. Sakelar yang terlihat pada skema ini menghubungkan basis Q1 ke GND. Pilih **Langkah** sekali untuk maju **100 ms**, lalu pilih **Lepas pemicu** dan **Jalankan**. Gunakan urutan yang sama setiap kali membandingkan pengukuran.
3. Amati dua LED dan dua kolektor selama beberapa siklus. Saat satu kolektor rendah, LED pada sisi itu menyala. Ukur periode, frekuensi, lebar pulsa, dan duty cycle. Pindahkan satu probe ke basis untuk melihat tegangan basis pulih sebelum sisi tersebut aktif kembali.
4. Ubah **C1 dari 10 µF menjadi 20 µF**. Reset dan ulangi pemicu dengan kondisi awal yang sama. Ukur ulang durasi kedua keadaan. Setelah itu coba kedua kapasitor **20 µF** untuk membedakan perubahan duty cycle dan perubahan periode.

| Percobaan | Target penerimaan |
| --- | --- |
| C1 dan C2 sama-sama 10 µF | Kedua LED menyala bergantian secara berulang. Lebar pulsa kolektor masing-masing mendekati separuh periode. Estimasi ideal memakai `T ≈ 0,69 × (RB2 × C1 + RB1 × C2)` dan memberi sekitar **0,46 s**. Catat periode aktual solver. |
| C1 20 µF dan C2 10 µF | Pemulihan basis Q2 lebih lama. Keadaan Q1 aktif bertahan lebih lama dan lebar HIGH kedua kolektor menjadi berbeda. |
| Kedua kapasitor 20 µF | Periode mendekati dua kali kasus 10 µF dan kedua lebar pulsa kembali mendekati simetris. |
| Satu sambungan silang dibuka | Kedipan berkelanjutan berhenti setelah transien. Menyambungkan kembali dan mengulang pemicu memulihkan osilasi. |
| Jeda, langkah, dan reset | Jeda menahan waktu serta keadaan kapasitor. Langkah melanjutkan dari keadaan itu. Reset dan pemicu yang sama menghasilkan urutan awal yang sama. |

- [x] Jadikan osilator contoh unggulan dengan skema, petunjuk pemicu, dan probe siap pakai. Beri label Q1/Q2, basis, kolektor, GND, dan kedua jaringan silang pada skema dan artikel. Pastikan pemicu dapat dioperasikan dengan ketukan dan keyboard.
- [x] Tuntaskan konvergensi pada perpindahan keadaan dengan menguji tahapan integrasi dan iterasi sambungan BJT. Pertahankan kontinuitas tegangan kapasitor ketika arus dan tegangan simpul berubah. Semua kedipan, keadaan LED, dan gelombang kolektor harus berasal dari hasil solver.
- [x] Verifikasi sekurangnya **10 siklus berturut-turut** setelah awal stabil pada ketiga kombinasi kapasitor di tabel. Uji Jalankan serta Langkah. Ulangi pada dua ukuran sublangkah dan targetkan selisih periode paling banyak **2%** serta selisih duty cycle paling banyak **2 poin persentase** antara hasil kedua sublangkah.
- [x] Ukur kedua kolektor dari sampel pada waktu simulasi yang sama. Pastikan penghitung periode dan duty cycle memakai siklus lengkap, termasuk saat waktu grafik berbeda dari langkah layar. Perlihatkan kondisi menunggu trigger, transien awal, dan hasil bila osilasi berhenti.
- [x] Uji sambungan silang yang dibuka, pemicu yang ditahan, serta pin yang mengambang. Saat solver gagal konvergen atau keluar dari batas model, tampilkan kondisi tersebut dan pertahankan sampel valid terakhir dengan status yang jelas.
- [x] Tulis artikel Bahasa Indonesia dan Inggris. Jelaskan umpan balik melalui kapasitor, kondisi saat dua LED bergantian, estimasi RC, dan hasil aktual. Tautkan ke latihan **LED berkedip dengan IC 555** dan **LED berkedip dengan Arduino** untuk membandingkan cara penentuan periode.

## 2. Latihan pendukung fungsi transistor

- [x] **Penguat common-emitter.** Ukur titik bias DC dan rasio Vpp keluaran terhadap masukan pada sinyal kecil. Amati keluaran berbalik fase dan terpotong saat amplitudo dinaikkan.
- [x] **Sakelar transistor.** Gunakan contoh NPN/PNP atau MOSFET yang sudah ada dan tambahkan pengukuran tahap kendali dan beban. Verifikasi LED padam dan menyala, serta tegangan dan arus beban pada keadaan OFF dan ON.
- [x] **Gerbang logika transistor diskret.** Rakit NOT, NAND, dan NOR dari transistor dan resistor. Uji setiap kombinasi input, level keluaran terhadap ambang HIGH/LOW, dan pengaruh beban keluaran.
- [x] **Buffer emitter follower.** Ukur selisih tegangan masukan–keluaran saat BJT aktif. Bandingkan respons sumber dengan beban langsung dan beban yang digerakkan lewat buffer.
- [x] **LED arus konstan.** Gunakan transistor sebagai pengatur arus dengan sasaran awal **sekitar 5 mA**. Ubah tegangan suplai atau beban, ukur arus LED dalam rentang regulasi, lalu dekatkan suplai ke batas saat arus mulai turun.
- [x] **Regulator transistor dan Zener.** Gunakan Zener **5,1 V** dan NPN sebagai transistor lintasan seri. Target ideal keluaran sekitar **4,4 V**. Ukur tegangan dan arus Zener serta VOUT saat input dan beban berubah. Tangkap kondisi saat arus referensi terlalu kecil untuk mempertahankan tegangan Zener dan keluaran turun.
- [x] **Pengubah level logika 5 V ke 3,3 V.** Pakai NPN open collector dengan pull-up ke 3,3 V dan GND bersama. Verifikasi input HIGH memberi output LOW dan input LOW memberi output mendekati 3,3 V. Lepas pull-up untuk menunjukkan kondisi ketika level HIGH gagal terbentuk.
- [x] **Latch satu bit.** Gunakan dua NPN dengan umpan balik silang resistif. Uji Set dan Reset. LED mempertahankan keadaan setelah tombol dilepas selama suplai aktif.
- [x] **Schmitt trigger transistor diskret.** Naikkan dan turunkan masukan segitiga. Ukur dua ambang switching yang terpisah dan cocokkan lebar histeresis dengan hasil solver.

- [x] Sediakan rangkaian siap jalan, probe yang sesuai, instruksi satu perubahan, dan hasil ukur acuan untuk tiap latihan. Gunakan nilai aktual dari fixture untuk menetapkan toleransi dan rentang kerja sebelum publikasi.
- [x] Terbitkan artikel dalam dua bahasa. Tautkan regulator diskret ke catu daya V9, gerbang diskret ke gerbang V8, dan pengubah level ke latihan Arduino serta ESP32 V10. Gunakan tautan latihan yang sudah ada untuk sakelar transistor.

## 3. Penyimpanan, regresi, dan QA

- [x] Simpan tipe komponen baru, parameter sumber dan Zener, kabel, posisi, serta pengaturan probe. Verifikasi pembukaan format lama sampai JSON V10 skema 9 dan nilai bawaan sumber 12 V. Buka kembali fixture C1 20 µF dan ukur ulang durasi kedua keadaan.
- [x] Uji simpan/buka dan impor/ekspor melalui kotak teks. Uji parameter di luar rentang dan JSON rusak tanpa kehilangan rangkaian yang sedang dibuka.
- [x] Jalankan regresi V1–V10, termasuk DMM, misi V3, BJT NPN/PNP, RC V5, osiloskop, driver relai, 555, regulator V9, dan sketch Arduino/ESP32. Periksa konsistensi tegangan serta arus setelah perubahan solver.
- [x] Uji contoh utama dan latihan pendukung dalam dua bahasa di browser internal pada desktop dan viewport HP **390 × 844**. Periksa keterbacaan label, pasang dan lepas kabel dengan ketukan, pengaturan kedua probe, edit kapasitor, tombol pemicu, dan akses keyboard.
- [x] Jalankan pemeriksaan sintaks, tes otomatis, dan build. Catat periode, frekuensi, lebar HIGH, duty cycle, ekstrem tegangan basis, batas model, fingerprint, jumlah halaman, serta hasil fixture pendukung.

## 4. Publikasi dan rilis

- [x] Verifikasi tautan langsung dan Bagikan pada lab serta artikel, posisi contoh unggulan, judul, deskripsi, canonical, `hreflang`, dan sitemap. Periksa panel persetujuan Google Analytics serta perilaku tag sebelum persetujuan.
- [x] Deploy preview Cloudflare Pages dan cocokkan commit. Karena browser memberi peringatan pada domain preview, ulangi alur dari pemicu awal hingga perubahan C1 pada commit yang sama melalui domain resmi.
- [x] Setelah deploy produksi diotorisasi, promosikan build yang lolos verifikasi. Buka latihan publik di `ecschema.com`, ulangi pengukuran utama, dan catat bukti rilis.

## Bukti rilis

- Baseline V10 terverifikasi pada commit [`569fc08`](https://github.com/andiwijaya/ecschema.com/commit/569fc083bcc796c761154b3c236edb1383739258), fingerprint `e7945201fe32`, dan 105 tes awal. Arduino membaca 500 ms, 555 membaca 720,873 ms dan duty cycle 54,808%, catu daya V9 membaca 11,997 V dengan riak 0,375 Vpp, dan sakelar NPN membaca 11,794 mA saat ON.
- Uji perencanaan memakai model V10 dan rail 5 V dari sumber virtual yang tersedia sebagai pengganti sementara. Fixture 10 µF per sisi dengan pemicu dilepas pada 100 ms berhenti karena `nonconvergent` pada langkah yang mulai di 140 ms untuk langkah 20 ms, dan 150 ms untuk langkah 5 ms. Pengukuran setelah perbaikan tercatat pada tabel rilis.
- V11 memakai konfigurasi sambungan BJT terakhir sebagai tebakan solver. Saat iterasi berulang, solver mencoba pergantian satu sambungan secara terbatas dan menerima solusi yang konsisten dengan ambang. Pada transien BJT–kapasitor, langkah yang gagal dibelah sebelum dicoba lagi. Fixture dengan sumber DC 5 V dan pemicu 100 ms lulus lebih dari 10 siklus lengkap pada sublangkah **2,5 ms dan 1,25 ms** untuk ketiga kombinasi kapasitor. Tegangan basis pada fixture nominal bergerak sekitar **−4,1 hingga +0,70 V** dalam batas model edukatif.
- Commit aplikasi [`45c61f5`](https://github.com/andiwijaya/ecschema.com/commit/45c61f5c39d47fc2de44f322fd1342adabd7549f) sukses di [preview Cloudflare](https://3236f375.ecschema-com.pages.dev/) dengan fingerprint `865d0bdec171`. Browser internal menampilkan peringatan domain sebelum lab preview terbuka. Pengujian interaktif diteruskan pada [deployment produksi commit yang sama](https://558d3dd3.ecschema-com.pages.dev/) melalui `ecschema.com`. QA HP menemukan target terminal yang terlalu rapat. [Perbaikan posisi terminal](https://github.com/andiwijaya/ecschema.com/commit/93df4513ad5fc6404470e4b9b8badf832dbaeffa) diikuti perenggangan jalur bias dan umpan balik Q2. Build rilis menghasilkan 92 halaman dan 32 aset dengan fingerprint `efd4a9e8162a`.
- Sebanyak 42 skrip lolos pemeriksaan sintaks dan **114 tes otomatis lulus**, termasuk kasus putus umpan balik, reset dari kondisi yang sama, batas Zener, tabel kebenaran, pengaruh beban, retensi latch, histeresis, simpan/buka dan migrasi JSON. Model sumber DC mendukung 0,1–24 V. Zener mendukung nominal 2,4–18 V pada arus acuan 5 mA, dengan resistansi dinamis 10 Ω dan batas 100 mA serta 0,5 W.
- Kesepuluh latihan diuji pada desktop dan viewport HP 390 × 844 dalam Bahasa Indonesia dan Inggris tanpa luapan horizontal halaman. Sakelar memakai latihan NPN yang diperbarui dan contoh MOSFET untuk LED. Di HP, sambungan C1 dilepas lewat ketukan, osilasi berhenti, kabel dipasang kembali lewat dua ketukan, dan satu probe dipindahkan ke basis lewat keyboard. Setelah C1 diedit ke 20 µF, pemicu diulang dan osilasi kembali terbaca 740 ms.
- Simpan/buka dan impor/ekspor kotak teks pada skema 10 mempertahankan C1 20 µF dan menghasilkan periode 740 ms setelah urutan pemicu diulang. Impor menolak tegangan sumber 25 V. Rangkaian Arduino dari skema 9 kembali membaca 500 ms setelah diimpor. Fixture lokal QA dibersihkan setelah pengujian.
- Posisi unggulan osilator, tautan Bagikan, judul, deskripsi, canonical, `hreflang`, serta tautan latihan diverifikasi dalam dua bahasa. [Sitemap produksi](https://ecschema.com/sitemap.xml) berisi 88 URL, termasuk 18 artikel V11 baru dan artikel sakelar NPN yang diperbarui dalam dua bahasa.
- Panel Analytics menampilkan dua pilihan dan tag belum dimuat dalam sesi QA sebelum persetujuan. Penerimaan event di laporan GA4 belum diperiksa. Console lab bersih saat simulasi desktop dan HP. Penampil XML browser mencatat pesan animasi tanpa URL sumber. Isi sitemap lulus pemeriksaan.

| Pengukuran produksi | Hasil |
| --- | --- |
| [Osilator dua transistor](https://ecschema.com/id/lab/?circuit=bjt-astable), C1/C2 10 µF | **495 ms**, lebar HIGH 238,674 ms pada kedua kolektor, duty cycle 48,217% |
| C1 20 µF dan C2 10 µF | **740 ms**, lebar HIGH CH1 229,722 ms dan CH2 486,174 ms, duty cycle **31,044% dan 65,701%** |
| Kedua kapasitor 20 µF | **990 ms**, lebar HIGH 477,829 ms pada kedua kolektor |
| [Penguat common-emitter](https://ecschema.com/id/lab/?circuit=bjt-common-emitter) dan [buffer](https://ecschema.com/id/lab/?circuit=bjt-emitter-follower) | Penguat sekitar 4,65 kali dengan fase terbalik. Buffer meneruskan 0,969 Vpp ke beban, sedangkan jalur langsung memberi 0,248 Vpp |
| [Sakelar NPN](https://ecschema.com/id/lab/?circuit=npn-switch) dan [gerbang diskret](https://ecschema.com/id/lab/?circuit=bjt-discrete-logic) | NPN 11,794 mA saat ON dan 0 A saat OFF. NOT/NAND/NOR cocok untuk keempat kombinasi. NAND pada 11 sekitar 0,402 V |
| [LED arus konstan](https://ecschema.com/id/lab/?circuit=bjt-constant-current) | 4,6074 mA pada 9 V, 4,6062 mA pada 5 V, dan turun ke 1,8098 mA pada 3 V |
| [Regulator transistor dan Zener](https://ecschema.com/id/lab/?circuit=bjt-zener-regulator) | 4,4016 V pada input 9 V dan beban 470 Ω, 4,3811 V pada 100 Ω, dan 3,8235 V saat input menjadi 4,8 V dengan beban 100 Ω |
| [Pengubah level](https://ecschema.com/id/lab/?circuit=bjt-level-shifter) dan [latch](https://ecschema.com/id/lab/?circuit=bjt-latch) | Keluaran level shifter sekitar 0,20–3,30 V. Latch menahan LED yang dipilih sesudah tombol Set atau Reset dilepas |
| [Schmitt trigger](https://ecschema.com/id/lab/?circuit=bjt-schmitt-trigger) | Ambang naik **1,321 V**, ambang turun **0,880 V**, dan histeresis **0,441 V** |
