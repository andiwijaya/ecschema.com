# Checklist ECSchema V5 Kapasitor dan Simulasi Transien

**Rilis produksi terverifikasi · 28 November 2026 WIB**

[Baseline rilis V4](CHECKLIST_V4_SEMIKONDUKTOR.md) · [Roadmap instrumen dan adaptor](PRD_V2_MULTIMETER.md#2-komponen-saat-ini-dan-prasyarat-adaptor-12-v)

V5 memungkinkan pengguna merakit rangkaian dengan kapasitor, menjalankan waktu simulasi, dan mengamati tegangan serta arus saat sakelar berubah posisi. Latihan utama memakai satu rangkaian RC dengan posisi **Isi** dan **Kosongkan**. Latihan lanjutan memakai LED yang meredup lalu padam setelah suplai dilepas. Centang setiap butir setelah kriteria penerimaannya terverifikasi.

## 0. Baseline dan asumsi simulasi

- [x] Cocokkan produksi dengan rilis V4. Catat commit, aset aktif, hasil build, dan tes otomatis sebelum perubahan.
- [x] Dokumentasikan model kapasitor ideal, tanda tegangan `V(A) − V(B)`, dan tanda arus positif yang masuk ke terminal A. Tetapkan rentang nilai kapasitansi dan langkah waktu yang didukung.
- [x] Gunakan rangkaian referensi **12 V, 1 kΩ, dan 1.000 µF** dengan kapasitor mulai dari 0 V. Validasi hasil terhadap solusi RC analitis sebelum memakai fixture untuk QA browser.

## 1. Kapasitor dan rangkaian contoh

- [x] Tambahkan **Kapasitor** pada palet lab bebas. Sediakan simbol dua terminal dan input kapasitansi dalam µF yang menerima nilai valid, termasuk 1.000 dan 2.000 µF. Beri pesan yang jelas untuk nilai kosong, nol, negatif, atau di luar rentang model.
- [x] Uji penempatan, pemindahan, rotasi, penghapusan, dan Undo/Redo. Pastikan identitas terminal, kabel, dan referensi probe konsisten ketika komponen digeser atau diputar.
- [x] Buat contoh RC yang siap dijalankan dengan DMM dalam mode Tegangan DC dan probe di kedua terminal kapasitor. Posisi **Isi** menghubungkan baterai melalui resistor. Posisi **Kosongkan** melepas baterai dan menutup lintasan kapasitor melalui resistor yang sama. Pastikan posisi sakelar memengaruhi rangkaian yang dihitung solver.
- [x] Buat contoh LED dengan resistor pembatas dan lintasan pengosongan. Setelah suplai dilepas, arus LED menurun, LED meredup lalu padam, dan tegangan kapasitor masih bisa dibaca. Uji rangkaian lengkap dengan model LED V4.

## 2. Solver transien dan perubahan sambungan

- [x] Hitung tegangan dan arus kapasitor dari kondisi sebelumnya serta waktu simulasi yang sudah berlalu. Mulai percobaan baru pada 0 V dan perbarui tegangan awal setiap fase dari hasil solver terakhir.
- [x] Saat sakelar dipindah, gunakan tegangan kapasitor saat itu. Uji perpindahan setelah 1 detik, setelah 5 detik, dan saat dijeda. Tegangan tetap kontinu pada fixture. Arus dapat berubah besar dan berbalik arah pada waktu peralihan.
- [x] Uji bahwa kapasitor ideal mempertahankan tegangan ketika suplai dilepas dan lintasan pengosongan terbuka. Tutup kembali lintasan dan verifikasi pengosongan berlanjut dari tegangan yang tersimpan.
- [x] Verifikasi konstanta waktu `τ = R × C`. Dengan 1 kΩ dan 2.000 µF, hasil pada detik kedua pengisian harus setara dengan hasil detik pertama pada 1.000 µF. Uji juga waktu pengosongan yang menjadi dua kali lebih lama pada kedua kapasitansi.
- [x] Tangani kaki terlepas, rangkaian mengambang, korslet, dan sambungan sumber ideal yang bertentangan dengan tegangan awal kapasitor. Tampilkan status yang bisa ditindaklanjuti untuk kondisi yang solver belum dapat tangani. Singkirkan angka terbaru yang tidak lagi sah dan pertahankan riwayat valid sampai titik kegagalan.

### Pembacaan referensi RC

Suplai 12 V, resistor 1 kΩ, kapasitor 1.000 µF, dan konstanta waktu 1 s. Sakelar dipindah ke **Kosongkan** tepat pada detik ke-5. Target berikut dibulatkan untuk tampilan. Bandingkan hasil mentah solver dengan nilai analitis memakai toleransi awal ±0,05 V dan ±0,10 mA untuk fixture ini.

| Waktu | Kondisi | Tegangan kapasitor | Arus kapasitor |
| --- | --- | ---: | ---: |
| 0 s | Baru mulai mengisi | 0 V | +12 mA |
| 1 s | Mengisi | 7,59 V | +4,41 mA |
| 5 s, sebelum pindah | Mengisi | 11,92 V | +0,08 mA |
| 5 s, sesudah pindah | Mulai kosongkan | 11,92 V | −11,92 mA |
| 6 s | Mengosongkan selama 1 s | 4,38 V | −4,38 mA |
| 10 s | Mengosongkan selama 5 s | 0,08 V | −0,08 mA |

Untuk uji pindah lebih awal, ubah posisi setelah 1 s pengisian. Pengosongan mulai dari sekitar 7,59 V dan mencapai sekitar 2,79 V setelah 1 s berikutnya.

## 3. Kontrol waktu, grafik, dan DMM

- [x] **Jalankan** memajukan waktu simulasi. **Jeda** mempertahankan waktu, tegangan terakhir, dan riwayat grafik. Melanjutkan simulasi dimulai dari titik itu.
- [x] **Langkah** memajukan satu langkah waktu ketika dijeda. **Ulang dari 0 V** mulai lagi pada waktu 0, mengosongkan kapasitor, dan membersihkan jejak grafik. Percobaan berikutnya memakai rangkaian, posisi sakelar, dan probe yang sedang aktif.
- [x] Tampilkan grafik tegangan kapasitor dalam volt dan arus kapasitor dalam ampere atau miliampere terhadap waktu dalam detik. Beri penanda saat sakelar dipindah dan tampilkan tanda arus. Uji pembacaan pada kedua sisi perpindahan, termasuk perubahan arus seketika.
- [x] Sinkronkan grafik, pembacaan pada komponen, dan DMM dengan langkah solver yang sama. Uji voltmeter paralel, pembalikan probe tegangan, serta amperemeter seri di lintasan yang benar. Beri status jelas jika pemasangan probe keliru atau pembacaan belum bisa ditentukan.
- [x] Uji kontrol dan grafik dengan keyboard dan pada viewport HP. Pastikan tombol sakelar, waktu, pembacaan terakhir, dan grafik mudah ditemukan. Uji grafik selama beberapa siklus isi dan kosongkan agar riwayat tetap runtut dan interaksi responsif.

## 4. Data rangkaian dan regresi V1–V4

- [x] Versikan JSON bila perlu. Uji simpan, buka, impor, dan ekspor kapasitor, kapasitansi, sambungan, posisi sakelar, dan penempatan probe. Buka file sebagai percobaan baru pada `t = 0` dengan kapasitor mulai dari 0 V.
- [x] Pulihkan rangkaian dan penyimpanan lokal dari JSON versi 1–3 beserta konfigurasi probe yang didukung. Gunakan fixture dan kotak teks untuk menguji kompatibilitas data.
- [x] Jalankan kembali contoh DC, contoh semikonduktor, lima mode DMM, dan misi troubleshooting V3–V4 termasuk dua varian LED. Periksa hasil ukur dan pemulihan progres.
- [x] Verifikasi mode ukur pasif pada rangkaian berkapasitor. Saat suplai masih tersambung, kapasitor masih bertegangan, atau kondisi ukur belum didukung, berikan petunjuk yang sesuai dan kosongkan angka yang tidak sah.

## 5. QA browser, metadata, dan rilis

- [x] Uji **Isi → Jeda → Langkah → Jalankan → Kosongkan → Ulang dari 0 V** di browser internal pada desktop dan viewport HP. Uji perpindahan sebelum penuh, resistor pengosongan dilepas, perubahan kapasitansi, grafik, serta contoh LED. Gunakan skenario tanpa dialog unggah atau unduh.
- [x] Verifikasi kedua bahasa, pemasangan dan pelepasan kabel, navigasi keyboard, serta tautan contoh dan tombol Bagikan di lab dan artikel. Periksa `canonical`, `hreflang`, sitemap, dan perilaku persetujuan Analytics yang berlaku di produksi.
- [x] Jalankan tes otomatis, pemeriksaan sintaks, dan build. Periksa console, lalu catat ukuran viewport, fixture, pembacaan aktual, dan ruang lingkup pengujian.
- [x] Deploy ke preview Cloudflare Pages. Cocokkan commit dan aset, ulangi alur RC serta contoh LED, dan selesaikan temuan sebelum promosi.
- [x] Setelah rilis diotorisasi, deploy commit yang lulus preview lewat GitHub dan Cloudflare Pages. Verifikasi alur pengisian dan pengosongan di `ecschema.com`, lalu catat commit produksi, tautan, dan bukti hasil ukur.

## Bukti

- 28 November 2026 WIB. Alur simulasi V5, fixture RC, dan target pembacaan dicatat sebagai dasar implementasi.
- Baseline produksi V4 cocok dengan `798b700` dan aset `0ebe12f30c09`. Contoh LED menyala di lab. Build V4 menghasilkan 32 halaman, 17 aset, dan 54 tes lulus.
- Rilis V5 menghasilkan 36 halaman, 32 entri sitemap, 19 aset, dan 63 tes otomatis lulus. Pemeriksaan sintaks lulus. Model kapasitor ideal mendukung 1–100.000 µF. Solver memakai sublangkah maksimum 25 ms. Lab memublikasikan pembacaan setiap 50 ms waktu simulasi, dengan Langkah manual 100 ms.
- Preview Cloudflare memakai [commit `82558f7`](https://github.com/andiwijaya/ecschema.com/commit/82558f7fb91e5e72566e6b826a653c3047e0cf61) dan aset `027d48a17104`. Browser internal desktop dan viewport 390 × 844 dengan lebar konten 375 CSS px memverifikasi Jalankan, Jeda, Langkah, perpindahan saat berjalan maupun dijeda, penanda grafik, dan Ulang dari 0 V. Kedua grafik terbaca tanpa gulir horizontal di viewport HP.
- DMM RC membaca 7,5856 V pada 1 s. Grafik menunjukkan arus berubah dari +4,414 mA ke −7,586 mA saat sakelar dipindah, sementara DMM tetap 7,5856 V. Setelah 1 s pengosongan, DMM membaca 2,7905 V. Solver juga memverifikasi 11,919 V saat sakelar dipindah pada 5 s dan 4,385 V satu detik sesudahnya.
- Browser menguji lintasan terbuka pada posisi Kosongkan. Tegangan tetap 7,5856 V dengan arus 0 mA, lalu turun ke 2,7905 V setelah kabel dipasang kembali dan waktu dimajukan 1 s. Kapasitor 2.000 µF mencapai sekitar 7,59 V dalam 2 s dan turun ke sekitar 2,79 V setelah 2 s pengosongan.
- Uji DMM memverifikasi pembalikan probe menjadi −7,5856 V, arus seri +4,4144 mA dan −7,5856 mA, serta pesan ketika kapasitor masih bertegangan atau terhubung singkat. Undo mengembalikan pembacaan valid dan riwayatnya. Penempatan, penggeseran, penghapusan, rotasi, Undo/Redo, pembacaan keyboard, dan pemasangan kabel dengan dua ketukan juga lulus.
- Pada contoh LED, suplai dilepas pada 1,5 s dengan tegangan kapasitor 9,4231 V. LED masih menyala dan meredup setelah 1 s pengosongan, lalu padam sementara kapasitor masih terbaca 1,5624 V. Alur ini berhasil di desktop dan viewport HP.
- Regresi browser meliputi sepuluh contoh DC dan semikonduktor, lima mode DMM, empat misi V3 termasuk kedua varian pembagi tegangan, serta dua varian misi LED V4. Progres misi V4 bertahan setelah reload. Data JSON versi 1–3 dan simpan/buka JSON versi 4 diperiksa lewat kotak teks. Console aplikasi bersih. Pengujian HP memakai viewport browser internal dan uji data berjalan tanpa dialog unggah atau unduh.
- Cloudflare Pages menerbitkan [commit rilis `82558f7`](https://github.com/andiwijaya/ecschema.com/commit/82558f7fb91e5e72566e6b826a653c3047e0cf61) dengan aset `027d48a17104`. Di [contoh RC produksi](https://ecschema.com/id/lab/?circuit=rc-charge-discharge), DMM membaca 7,5856 V sebelum dan sesudah sakelar dipindah serta 2,7905 V setelah 1 s pengosongan. [Contoh LED](https://ecschema.com/id/lab/?circuit=led-capacitor-fade) meredup lalu padam pada viewport HP, dengan kapasitor masih terbaca 1,5624 V. Versi Inggris dapat dibuka dan console aplikasi bersih.
- Sitemap produksi memuat kedua artikel V5 dalam Bahasa Indonesia dan Inggris. Artikel RC memuat URL kanonis, `hreflang`, dan deskripsi yang sesuai, dengan tautan ke lab yang membuka percobaan pada 0 V. Tombol Bagikan di artikel dan contoh mengarah ke URL produksi. Skrip Analytics dan pilihan persetujuan diperiksa tanpa mengubah pilihan pengguna.
