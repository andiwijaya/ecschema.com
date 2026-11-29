# Checklist ECSchema V11 Osilator dan fungsi transistor diskret

**Rencana implementasi**

[Baseline rilis V10](CHECKLIST_V10_ARDUINO_ESP32_SKETCH.md) · [Model transistor V4](CHECKLIST_V4_SEMIKONDUKTOR.md) · [Transien kapasitor V5](CHECKLIST_V5_KAPASITOR_TRANSIEN.md) · [Osiloskop V6](CHECKLIST_V6_OSILOSKOP_GENERATOR.md)

Latihan utama V11 adalah **Osilator dua transistor**. Dua BJT NPN, dua jaringan RC yang disilangkan, dan dua LED memperlihatkan bagaimana energi dari catu DC menghasilkan kedipan berulang. Latihan pendukung mencakup penguat, sakelar, gerbang logika, buffer, pengatur arus, regulator transistor dan Zener, pengubah level logika, latch, serta Schmitt trigger. Centang setiap butir setelah hasilnya terverifikasi.

## 0. Baseline dan model

- [ ] Cocokkan produksi dengan rilis V10. Catat commit, fingerprint, dan hasil tes awal. Jalankan contoh NPN, latihan 555, catu daya 12 V, dan Arduino dengan tombol izin sebagai pembanding.
- [ ] Reproduksi kegagalan konvergensi pada fixture NPN–RC di bawah. Simpan konfigurasi rangkaian, waktu kegagalan, kondisi kedua kapasitor, dan diagnostik solver sebagai fixture regresi.
- [ ] Gunakan model BJT dan LED yang sudah ada sebagai awal. Periksa perilaku cut-off, aktif, dan saturasi di sekitar perpindahan keadaan. Catat persamaan, parameter, rentang arus, serta batas model untuk bias balik basis–emitor. Pilih rail nominal **5 V** untuk latihan utama dan validasi tegangan minimum basis pada semua kombinasi uji kapasitor. [Contoh batas bias balik 2N3904 dari onsemi](https://www.onsemi.com/pdf/datasheet/2n3904-d.pdf)
- [ ] Sediakan sumber DC yang bisa disetel untuk fixture 5 V dan 3,3 V. Pertahankan nilai bawaan 12 V untuk contoh dan data lama. Uji polaritas, perubahan tegangan, konflik antarsumber, pengukuran DMM, serta simpan/buka nilai sumber.
- [ ] Tambahkan model dioda Zener untuk latihan regulator. Verifikasi konduksi maju dan balik, hubungan tegangan dengan arus di sekitar tegangan nominal, serta diagnostik batas arus atau daya model. Hubungkan ke simbol, pemasangan probe, rotasi, dan penyimpanan.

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

- [ ] Jadikan osilator contoh unggulan dengan skema, petunjuk pemicu, dan probe siap pakai. Beri label Q1/Q2, basis, kolektor, GND, dan kedua jaringan silang pada skema dan artikel. Pastikan pemicu dapat dioperasikan dengan ketukan dan keyboard.
- [ ] Tuntaskan konvergensi pada perpindahan keadaan dengan menguji tahapan integrasi dan iterasi sambungan BJT. Pertahankan kontinuitas tegangan kapasitor ketika arus dan tegangan simpul berubah. Semua kedipan, keadaan LED, dan gelombang kolektor harus berasal dari hasil solver.
- [ ] Verifikasi sekurangnya **10 siklus berturut-turut** setelah awal stabil pada ketiga kombinasi kapasitor di tabel. Uji Jalankan serta Langkah. Ulangi pada dua ukuran sublangkah dan targetkan selisih periode paling banyak **2%** serta selisih duty cycle paling banyak **2 poin persentase** antara hasil kedua sublangkah.
- [ ] Ukur kedua kolektor dari sampel pada waktu simulasi yang sama. Pastikan penghitung periode dan duty cycle memakai siklus lengkap, termasuk saat waktu grafik berbeda dari langkah layar. Perlihatkan kondisi menunggu trigger, transien awal, dan hasil bila osilasi berhenti.
- [ ] Uji sambungan silang yang dibuka, pemicu yang ditahan, serta pin yang mengambang. Saat solver gagal konvergen atau keluar dari batas model, tampilkan kondisi tersebut dan pertahankan sampel valid terakhir dengan status yang jelas.
- [ ] Tulis artikel Bahasa Indonesia dan Inggris. Jelaskan umpan balik melalui kapasitor, kondisi saat dua LED bergantian, estimasi RC, dan hasil aktual. Tautkan ke latihan **LED berkedip dengan IC 555** dan **LED berkedip dengan Arduino** untuk membandingkan cara penentuan periode.

## 2. Latihan pendukung fungsi transistor

- [ ] **Penguat common-emitter.** Ukur titik bias DC dan rasio Vpp keluaran terhadap masukan pada sinyal kecil. Amati keluaran berbalik fase dan terpotong saat amplitudo dinaikkan.
- [ ] **Sakelar transistor.** Gunakan contoh NPN/PNP atau MOSFET yang sudah ada dan tambahkan pengukuran tahap kendali dan beban. Verifikasi LED padam dan menyala, serta tegangan dan arus beban pada keadaan OFF dan ON.
- [ ] **Gerbang logika transistor diskret.** Rakit NOT, NAND, dan NOR dari transistor dan resistor. Uji setiap kombinasi input, level keluaran terhadap ambang HIGH/LOW, dan pengaruh beban keluaran.
- [ ] **Buffer emitter follower.** Ukur selisih tegangan masukan–keluaran saat BJT aktif. Bandingkan respons sumber dengan beban langsung dan beban yang digerakkan lewat buffer.
- [ ] **LED arus konstan.** Gunakan transistor sebagai pengatur arus dengan sasaran awal **sekitar 5 mA**. Ubah tegangan suplai atau beban, ukur arus LED dalam rentang regulasi, lalu dekatkan suplai ke batas saat arus mulai turun.
- [ ] **Regulator transistor dan Zener.** Gunakan Zener **5,1 V** dan NPN sebagai transistor lintasan seri. Target ideal keluaran sekitar **4,4 V**. Ukur tegangan dan arus Zener serta VOUT saat input dan beban berubah. Tangkap kondisi saat arus referensi terlalu kecil untuk mempertahankan tegangan Zener dan keluaran turun.
- [ ] **Pengubah level logika 5 V ke 3,3 V.** Pakai NPN open collector dengan pull-up ke 3,3 V dan GND bersama. Verifikasi input HIGH memberi output LOW dan input LOW memberi output mendekati 3,3 V. Lepas pull-up untuk menunjukkan kondisi ketika level HIGH gagal terbentuk.
- [ ] **Latch satu bit.** Gunakan dua NPN dengan umpan balik silang resistif. Uji Set dan Reset. LED mempertahankan keadaan setelah tombol dilepas selama suplai aktif.
- [ ] **Schmitt trigger transistor diskret.** Naikkan dan turunkan masukan segitiga. Ukur dua ambang switching yang terpisah dan cocokkan lebar histeresis dengan hasil solver.

- [ ] Sediakan rangkaian siap jalan, probe yang sesuai, instruksi satu perubahan, dan hasil ukur acuan untuk tiap latihan. Gunakan nilai aktual dari fixture untuk menetapkan toleransi dan rentang kerja sebelum publikasi.
- [ ] Terbitkan artikel dalam dua bahasa. Tautkan regulator diskret ke catu daya V9, gerbang diskret ke gerbang V8, dan pengubah level ke latihan Arduino serta ESP32 V10. Gunakan tautan latihan yang sudah ada untuk sakelar transistor.

## 3. Penyimpanan, regresi, dan QA

- [ ] Simpan tipe komponen baru, parameter sumber dan Zener, kabel, posisi, serta pengaturan probe. Verifikasi pembukaan format lama sampai JSON V10 skema 9 dan nilai bawaan sumber 12 V. Buka kembali fixture C1 20 µF dan ukur ulang durasi kedua keadaan.
- [ ] Uji simpan/buka dan impor/ekspor melalui kotak teks. Uji parameter di luar rentang dan JSON rusak tanpa kehilangan rangkaian yang sedang dibuka.
- [ ] Jalankan regresi V1–V10, termasuk DMM, misi V3, BJT NPN/PNP, RC V5, osiloskop, driver relai, 555, regulator V9, dan sketch Arduino/ESP32. Periksa konsistensi tegangan serta arus setelah perubahan solver.
- [ ] Uji contoh utama dan latihan pendukung dalam dua bahasa di browser internal pada desktop dan viewport HP **390 × 844**. Periksa keterbacaan label, pasang dan lepas kabel dengan ketukan, pengaturan kedua probe, edit kapasitor, tombol pemicu, dan akses keyboard.
- [ ] Jalankan pemeriksaan sintaks, tes otomatis, dan build. Catat periode, frekuensi, lebar HIGH, duty cycle, ekstrem tegangan basis, batas model, fingerprint, jumlah halaman, serta hasil fixture pendukung.

## 4. Publikasi dan rilis

- [ ] Verifikasi tautan langsung dan Bagikan pada lab serta artikel, posisi contoh unggulan, judul, deskripsi, canonical, `hreflang`, dan sitemap. Periksa panel persetujuan Google Analytics serta perilaku tag sebelum persetujuan.
- [ ] Setelah implementasi diotorisasi, deploy preview Cloudflare Pages. Cocokkan commit dan fingerprint. Ulangi alur utama dari pemicu awal sampai pengukuran setelah C1 dinaikkan, lalu periksa latihan pendukung.
- [ ] Setelah deploy produksi diotorisasi, promosikan build yang lolos verifikasi. Buka latihan publik di `ecschema.com`, ulangi pengukuran utama, dan catat bukti rilis.

## Bukti awal

- Baseline V10 tercatat pada commit [`569fc08`](https://github.com/andiwijaya/ecschema.com/commit/569fc083bcc796c761154b3c236edb1383739258), fingerprint `e7945201fe32`, dan 105 tes lulus menurut catatan rilis.
- Uji perencanaan memakai model V10 dan rail 5 V dari sumber virtual yang tersedia sebagai pengganti sementara. Fixture 10 µF per sisi dengan pemicu dilepas pada 100 ms berhenti karena `nonconvergent` pada langkah yang mulai di 140 ms untuk langkah 20 ms, dan 150 ms untuk langkah 5 ms. Periode aktual menunggu perbaikan dan pengukuran solver.
