# Checklist ECSchema V7 Induktor, MOSFET, dan Relai

**Terverifikasi di produksi · 28 November 2026 WIB**

[Baseline rilis V6](CHECKLIST_V6_OSILOSKOP_GENERATOR.md) · [Catatan roadmap adaptor](PRD_V2_MULTIMETER.md#2-komponen-saat-ini-dan-prasyarat-adaptor-12-v)

V7 menambahkan induktor, MOSFET kanal-N, dan relai ke lab bebas. Latihan utama **Driver relai dengan MOSFET dan dioda flyback** memperlihatkan bagaimana sakelar pada gate mengendalikan kumparan dan bagaimana kontak relai menyalakan beban pada rangkaian terpisah. Latihan RL dan sakelar LED memperkenalkan masing-masing konsep. Centang butir setelah hasilnya terverifikasi.

## 0. Baseline dan parameter model

- [x] Cocokkan produksi dengan rilis V6. Catat commit, aset aktif, hasil build, dan tes awal. Jalankan contoh filter RC dan periksa hasil ukur dua kanal.
- [x] Tetapkan satuan, nilai awal, dan rentang input untuk induktansi serta parameter kumparan. Dokumentasikan model MOSFET dan kriteria perpindahan kontak relai. Pakai nilai contoh di bagian 5 sebagai acuan awal.
- [x] Tetapkan cara mengukur waktu peralihan dan toleransi sebelum mengunci fixture. Ambil arus, tegangan, dan status komponen dari solver pada satu waktu simulasi.

## 1. Komponen dan interaksi lab

- [x] Tambahkan induktor, MOSFET kanal-N, dan relai ke palet dalam Bahasa Indonesia dan Inggris. Beri label terminal A/B, G/D/S, serta dua terminal kumparan dan COM/NO/NC pada relai. Gunakan simbol yang tetap terbaca saat diputar.
- [x] Hubungkan komponen baru ke alur penempatan, geser, rotasi, hapus, Undo/Redo, dan pemasangan kabel. Pastikan identitas terminal, kabel, dan probe bertahan saat simbol digeser atau diputar.
- [x] Tampilkan parameter yang didukung dan pembacaan tiap komponen di panel detail. Tampilkan status kanal MOSFET, arus kumparan, dan posisi kontak aktif dengan label yang bisa dibaca tanpa mengandalkan warna.
- [x] Uji penempatan, pemasangan dan pelepasan kabel, serta pemilihan terminal relai di viewport HP. Pastikan jarak dan target ketuk membuat kedua terminal kumparan dan tiga kontak mudah dipilih, termasuk saat menggunakan keyboard.

## 2. Induktor dan solver transien

- [x] Tambahkan induktor ideal dengan induktansi yang bisa diubah dan arus awal 0 A saat percobaan baru. Terapkan hubungan tegangan dan laju perubahan arus dalam solver transien. Uji polaritas tegangan dan arah arus ketika terminal dibalik.
- [x] Uji rangkaian RL pada arus awal, satu konstanta waktu, beberapa konstanta waktu, dan keadaan tunak. Uji rangkaian dengan induktor dan kapasitor bersama agar kedua keadaan transien memakai langkah waktu yang sama.
- [x] Gunakan sublangkah yang cukup untuk respons RL dan peristiwa perpindahan relai. Uji kontinuitas arus induktor di tepi sinyal dan saat jalur arus berpindah ke dioda flyback. Ulangi fixture dengan ukuran langkah berbeda untuk mengukur selisih hasil.
- [x] Saat kumparan berarus kehilangan lintasan yang bisa diselesaikan model, tampilkan peringatan pada cabang terkait. Jaga waktu dan keadaan terakhir yang valid agar latihan bisa diteruskan setelah lintasan dipulihkan. Uji kasus ini bersama korslet sumber dan konflik keadaan reaktif.

## 3. MOSFET kanal-N

- [x] Modelkan kanal enhancement dengan status berdasarkan `VGS`, hambatan kanal saat aktif, dan dioda body dari Source ke Drain. Gate ideal memakai impedansi tinggi. Catat parameter model sebagai besaran simulasi edukatif.
- [x] Uji gate rendah dan tinggi, kondisi tepat pada ambang, serta Source yang berada di atas 0 V. Uji bahwa gate mengambang yang tidak terdefinisi memunculkan status jelas. Tambahkan resistor pull-down pada contoh yang mempunyai sakelar gate.
- [x] Uji tegangan dan arus Drain–Source saat kanal mati dan menghantar. Uji dioda body dalam kedua arah dengan kanal mati, status saat kutub Drain dan Source tertukar, serta pembacaan DMM pada beban.
- [x] Buat contoh **Sakelar LED dengan MOSFET kanal-N**. Sediakan keadaan siap jalan dengan sakelar gate dan pull-down. Pengguna mengukur `VGS` lalu memeriksa arus LED saat kondisi gate berubah.

## 4. Relai

- [x] Modelkan satu kumparan dengan resistansi dan induktansi seri serta satu set kontak pindah COM/NO/NC. Hubungkan kumparan dan kontak melalui keadaan logis relai serta jaga isolasi listrik di solver.
- [x] Tetapkan ambang arus tarik dan lepas yang berbeda. Gunakan besar arus pada relai tak terpolarisasi. Dari kondisi awal, COM terhubung ke NC. Saat besar arus mencapai ambang tarik, COM berpindah ke NO dan bertahan sampai besar arus turun ke ambang lepas.
- [x] Uji kedua arah perpindahan, arus di antara ambang, arus kumparan yang berbalik arah, dan pergantian dekat ambang. Pastikan hanya satu kontak aktif pada setiap keadaan dan perpindahan tidak melompat karena ukuran langkah.
- [x] Uji sisi kontak dengan sumber dan beban sendiri. Verifikasi bahwa kontak NO dan NC mengalihkan beban sesuai keadaan serta pengukuran antar sisi tanpa referensi bersama tetap tak terdefinisi.
- [x] Catat peristiwa tarik dan lepas pada waktu simulasi. Pastikan Jalankan, Jeda, Langkah, dan Ulang menampilkan keadaan relai yang konsisten. Ulang mengembalikan arus kumparan ke 0 A dan COM ke NC.

## 5. Latihan dan angka acuan

**Latihan utama.** Gunakan suplai kontrol 12 V, MOSFET kanal-N sebagai sakelar sisi ground, pull-down gate, serta relai dengan kumparan 120 Ω dan 10 H. Untuk fixture, ambang MOSFET 3 V, hambatan kanal aktif 0,10 Ω, arus tarik relai 60 mA, dan arus lepas 25 mA. Kontak berpindah pada waktu ambang arus tercapai. Dioda flyback memakai model V4 dengan katoda ke +12 V dan anoda ke Drain. Kontak NO menyalakan LED dengan resistor 1 kΩ dari suplai 12 V di sisi beban terpisah.

1. Buka contoh dengan gate rendah, CH1 di Gate, CH2 di Drain, dan referensi osiloskop di Source yang terhubung ke ground kontrol. Lihat posisi COM–NC dan LED padam.
2. Aktifkan gate pada waktu 0 lalu majukan simulasi. Amati arus kumparan naik sampai relai berpindah ke NO dan LED menyala.
3. Gunakan **Langkah** sampai waktu menunjukkan 0,400 s, lalu matikan gate. Lanjutkan simulasi. Bandingkan tepi turun pada CH1, kenaikan tegangan Drain, dan peluruhan arus kumparan saat dioda menghantar. Amati LED padam setelah ambang lepas tercapai.

| Fixture | Titik uji | Target analitis |
| --- | --- | --- |
| RL seri 12 V, 100 Ω, 10 H | Saat mulai, 0,100 s, 0,300 s, dan tunak | Arus 0 A, 75,85 mA, 114,03 mA, dan 120,00 mA |
| Sakelar LED dengan MOSFET | `VGS = 0 V` lalu `VGS = 12 V` | LED padam dengan arus 0 mA, lalu menyala dengan arus sekitar 10,00 mA melalui LED dan resistor 1 kΩ |
| Driver relai saat dinyalakan | Arus pertama kali mencapai 60 mA | COM pindah ke NO sekitar 76,4 ms setelah gate aktif dan LED menyala |
| Driver relai saat dimatikan pada 0,400 s | Tepat sebelum dan sesudah tepi | Arus kumparan tetap sekitar 99,10 mA. Tegangan Drain naik dari sekitar 0,010 V ke 12,705 V |
| Driver relai saat arus meluruh | Arus kumparan turun sampai 25 mA | COM kembali ke NC sekitar 102,0 ms setelah gate dimatikan, atau pada waktu simulasi 0,502 s. LED padam |

- [x] Buat contoh **Respons arus rangkaian RL**. Sediakan langkah pengamatan pada 0,100 s dan 0,300 s. Dengan resistor di sisi ground, tampilkan tegangan resistor di osiloskop sebagai cara menghitung arus melalui `I = V/R`.
- [x] Jadikan **Driver relai dengan MOSFET dan dioda flyback** contoh utama V7. Sediakan rangkaian siap jalan lengkap, akses langsung dari katalog, dan instruksi untuk mengaktifkan serta mematikan gate pada waktu yang ditentukan.
- [x] Tampilkan arus kumparan dan waktu perpindahan kontak dari solver bersama grafik CH1 dan CH2. Gunakan contoh skala 50 ms/div dan 5 V/div dengan trigger CH1 turun pada 6 V untuk menangkap tepi OFF setelah simulasi dilanjutkan.
- [x] Rekam sampel sebelum dan sesudah perubahan gate pada cap waktu yang sama dan pertahankan konteks sebelum tepi pada grafik. Uji akuisisi baru ketika probe atau sambungan rangkaian dipindah.
- [x] Verifikasi kelima baris fixture dengan tes otomatis dan gunakan angka yang terbaca di lab untuk QA browser. Mulai dengan toleransi ±1 mA untuk arus, ±0,05 V untuk tegangan, dan ±2 ms untuk waktu perpindahan kontak.
- [x] Terbitkan artikel Bahasa Indonesia dan Inggris untuk masing-masing dari tiga latihan. Panduan driver relai menjelaskan peran pull-down dan dioda flyback serta titik ukur di sisi kontrol dan beban.

## 6. Penyimpanan, regresi, dan QA

- [x] Simpan komponen, parameter, terminal, serta konfigurasi DMM dan osiloskop dalam skema JSON yang diperbarui. Uji buka ulang, impor/ekspor lewat kotak teks, pemulihan JSON versi 1–5, dan penyimpanan lokal lama. Percobaan yang dibuka mulai dari 0 s dengan keadaan awal komponennya.
- [x] Jalankan regresi DC V1, lima mode DMM, misi V3–V4, dan latihan RC serta LED V5. Gunakan fixture V6 untuk memeriksa generator, trigger, dua kanal, dan angka filter RC.
- [x] Jalankan tiga latihan V7 melalui tautan langsung di browser internal pada desktop dan viewport HP 390 × 844. Uji kedua bahasa, kontrol waktu, konsistensi DMM dan osiloskop, dan console. Gunakan kotak teks untuk QA JSON.
- [x] Jalankan build, pemeriksaan sintaks, dan tes otomatis. Catat versi skema, commit, fingerprint aset, viewport, hasil ukur, dan batas model yang memengaruhi interpretasi hasil.

## 7. Publikasi dan rilis

- [x] Tampilkan latihan utama di katalog contoh, tautkan dari artikel, dan periksa tombol **Bagikan** di lab serta artikel untuk ketiga contoh. Cocokkan tautan Bahasa Indonesia dan Inggris dengan halaman tujuan.
- [x] Periksa judul, deskripsi, canonical, `hreflang`, sitemap, serta panel persetujuan Analytics pada produksi. Catat cakupan verifikasi Analytics.
- [x] Deploy preview Cloudflare Pages dan cocokkan commit serta aset. Ulangi alur driver relai dari gate rendah hingga LED padam dan verifikasi hasil terhadap fixture.
- [x] Setelah implementasi dan deploy diotorisasi, promosikan commit yang lulus preview. Verifikasi tiga tautan publik dan ulangi pembacaan driver relai di `ecschema.com`. Catat bukti rilis di bawah.

## Bukti

- Baseline V6 cocok dengan commit [`4ae53df`](https://github.com/andiwijaya/ecschema.com/commit/4ae53df731aeb6e48fc134d537e38af516d1ac54) dan aset `09dc6a49b168`. Semua 71 tes lama lulus. Filter RC pada produksi awal membaca 3,998 Vpp di CH1 dan 2,829 Vpp di CH2.
- Commit aplikasi V7 [`e7f02c6`](https://github.com/andiwijaya/ecschema.com/commit/e7f02c6f3c06df17849ed4221a22edecb94db583) menghasilkan 48 halaman HTML, 23 aset dengan fingerprint `b9c7b5b6ead2`, dan 44 URL sitemap. Pemeriksaan sintaks dan 81 tes lulus.
- Model edukatif mendukung induktansi 1 mH–10 H, resistansi kumparan 1 Ω–10 kΩ, serta ambang arus tarik dan lepas 1–500 mA dengan ambang lepas lebih rendah. MOSFET memakai ambang Gate–Source 3 V, resistansi aktif 0,10 Ω, batas arus model 1 A, dan dioda body. Kontak ideal berpindah pada ambang arus kumparan dengan jeda mekanis 0 s.
- Hasil browser produksi. RL membaca 75,857 mA di 0,100 s dan 114,027 mA di 0,300 s. LED pada contoh MOSFET berubah dari 0 A ke 9,9985 mA. Driver relai menarik pada 76,392 ms. Pada tepi OFF di 0,400 s, arus kumparan tetap 99,098 mA dan Drain naik dari 9,9098 mV ke 12,705 V. Kontak melepas pada 502,013 ms atau sekitar 102,013 ms setelah gate dimatikan. Trigger CH1 terkunci pada 0,400 s.
- Tes otomatis memverifikasi respons RL dan LC, pembalikan polaritas, `VGS` saat Source berada di 4 V terhadap ground, dioda body, peralihan relai dengan langkah berbeda, isolasi beban, dan pemulihan arus setelah lintasan flyback dipulihkan. Toleransi driver adalah ±1 mA, ±0,05 V, dan ±2 ms. Model menampilkan diagnostik saat kumparan berarus kehilangan lintasan.
- [Preview Cloudflare](https://067c30cb.ecschema-com.pages.dev/id/lab/?circuit=relay-driver) diuji dengan browser internal, termasuk kedua bahasa, desktop, dan viewport HP 390 × 844. Pengujian mengulang alur setelah merapikan jarak terminal relai. Kelima titik kumparan dan kontak dapat dipilih. Kabel sisi beban dilepas lalu dipasang kembali dengan dua ketukan. Penempatan, rotasi, pelepasan, dan Undo/Redo diperiksa pada komponen baru.
- JSON skema 6 pulih lewat simpan/buka lokal dan kotak teks. Ekspor produksi V6 dengan skema 5 diimpor lewat teks dan filter kembali membaca sekitar 2,83 Vpp di CH2. Tes otomatis juga mencakup migrasi skema 1–4. Pembukaan rangkaian mereset waktu, arus kumparan, dan peristiwa kontak.
- Regresi browser V1–V6 mencakup Hukum Ohm 12 mA, kelima mode multimeter, pembukaan misi LED, isi dan kosongkan RC, LED meredup, serta penguncian trigger dan pembacaan 2,829 Vpp di CH2 pada filter RC.
- [Deployment produksi Cloudflare](https://72d3be79.ecschema-com.pages.dev/) cocok dengan commit preview. Hasil diperiksa pada [driver relai](https://ecschema.com/id/lab/?circuit=relay-driver), [respons RL](https://ecschema.com/id/lab/?circuit=rl-step-response), dan [sakelar LED MOSFET](https://ecschema.com/id/lab/?circuit=mosfet-led-switch).
- Tombol Bagikan pada tiga latihan dan enam artikel menghasilkan tautan publik yang sesuai. Canonical, `hreflang`, deskripsi, dan [sitemap publik](https://ecschema.com/sitemap.xml) terverifikasi. Panel Analytics menampilkan dua pilihan dan tag belum dimuat sebelum persetujuan pada sesi QA. Pengiriman event ke laporan GA4 berada di luar pengujian rilis ini.
- Pemeriksaan ulang driver pada tab produksi baru menghasilkan console bersih. Satu pesan animasi tanpa URL sumber muncul selama rangkaian QA berbasis alat browser.
