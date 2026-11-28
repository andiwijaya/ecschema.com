# Checklist ECSchema V5 Kapasitor dan Simulasi Transien

**Siap diimplementasikan · 28 November 2026 WIB**

[Baseline rilis V4](CHECKLIST_V4_SEMIKONDUKTOR.md) · [Roadmap instrumen dan adaptor](PRD_V2_MULTIMETER.md#2-komponen-saat-ini-dan-prasyarat-adaptor-12-v)

V5 memungkinkan pengguna merakit rangkaian dengan kapasitor, menjalankan waktu simulasi, dan mengamati tegangan serta arus saat sakelar berubah posisi. Latihan utama memakai satu rangkaian RC dengan posisi **Isi** dan **Kosongkan**. Latihan lanjutan memakai LED yang meredup lalu padam setelah suplai dilepas. Centang setiap butir setelah kriteria penerimaannya terverifikasi.

## 0. Baseline dan asumsi simulasi

- [ ] Cocokkan produksi dengan rilis V4. Catat commit, aset aktif, hasil build, dan tes otomatis sebelum perubahan.
- [ ] Dokumentasikan model kapasitor ideal, tanda tegangan `V(A) − V(B)`, dan tanda arus positif yang masuk ke terminal A. Tetapkan rentang nilai kapasitansi dan langkah waktu yang didukung.
- [ ] Gunakan rangkaian referensi **12 V, 1 kΩ, dan 1.000 µF** dengan kapasitor mulai dari 0 V. Validasi hasil terhadap solusi RC analitis sebelum memakai fixture untuk QA browser.

## 1. Kapasitor dan rangkaian contoh

- [ ] Tambahkan **Kapasitor** pada palet lab bebas. Sediakan simbol dua terminal dan input kapasitansi dalam µF yang menerima nilai valid, termasuk 1.000 dan 2.000 µF. Beri pesan yang jelas untuk nilai kosong, nol, negatif, atau di luar rentang model.
- [ ] Uji penempatan, pemindahan, rotasi, penghapusan, dan Undo/Redo. Pastikan identitas terminal, kabel, dan referensi probe konsisten ketika komponen digeser atau diputar.
- [ ] Buat contoh RC yang siap dijalankan dengan DMM dalam mode Tegangan DC dan probe di kedua terminal kapasitor. Posisi **Isi** menghubungkan baterai melalui resistor. Posisi **Kosongkan** melepas baterai dan menutup lintasan kapasitor melalui resistor yang sama. Pastikan posisi sakelar memengaruhi rangkaian yang dihitung solver.
- [ ] Buat contoh LED dengan resistor pembatas dan lintasan pengosongan. Setelah suplai dilepas, arus LED menurun, LED meredup lalu padam, dan tegangan kapasitor masih bisa dibaca. Uji rangkaian lengkap dengan model LED V4.

## 2. Solver transien dan perubahan sambungan

- [ ] Hitung tegangan dan arus kapasitor dari kondisi sebelumnya serta waktu simulasi yang sudah berlalu. Mulai percobaan baru pada 0 V dan perbarui tegangan awal setiap fase dari hasil solver terakhir.
- [ ] Saat sakelar dipindah, gunakan tegangan kapasitor saat itu. Uji perpindahan setelah 1 detik, setelah 5 detik, dan saat dijeda. Tegangan tetap kontinu pada fixture. Arus dapat berubah besar dan berbalik arah pada waktu peralihan.
- [ ] Uji bahwa kapasitor ideal mempertahankan tegangan ketika suplai dilepas dan lintasan pengosongan terbuka. Tutup kembali lintasan dan verifikasi pengosongan berlanjut dari tegangan yang tersimpan.
- [ ] Verifikasi konstanta waktu `τ = R × C`. Dengan 1 kΩ dan 2.000 µF, hasil pada detik kedua pengisian harus setara dengan hasil detik pertama pada 1.000 µF. Uji juga waktu pengosongan yang menjadi dua kali lebih lama pada kedua kapasitansi.
- [ ] Tangani kaki terlepas, rangkaian mengambang, korslet, dan sambungan sumber ideal yang bertentangan dengan tegangan awal kapasitor. Tampilkan status yang bisa ditindaklanjuti untuk kondisi yang solver belum dapat tangani. Singkirkan angka terbaru yang tidak lagi sah dan pertahankan riwayat valid sampai titik kegagalan.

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

- [ ] **Jalankan** memajukan waktu simulasi. **Jeda** mempertahankan waktu, tegangan terakhir, dan riwayat grafik. Melanjutkan simulasi dimulai dari titik itu.
- [ ] **Langkah** memajukan satu langkah waktu ketika dijeda. **Ulang dari 0 V** mulai lagi pada waktu 0, mengosongkan kapasitor, dan membersihkan jejak grafik. Percobaan berikutnya memakai rangkaian, posisi sakelar, dan probe yang sedang aktif.
- [ ] Tampilkan grafik tegangan kapasitor dalam volt dan arus kapasitor dalam ampere atau miliampere terhadap waktu dalam detik. Beri penanda saat sakelar dipindah dan tampilkan tanda arus. Uji pembacaan pada kedua sisi perpindahan, termasuk perubahan arus seketika.
- [ ] Sinkronkan grafik, pembacaan pada komponen, dan DMM dengan langkah solver yang sama. Uji voltmeter paralel, pembalikan probe tegangan, serta amperemeter seri di lintasan yang benar. Beri status jelas jika pemasangan probe keliru atau pembacaan belum bisa ditentukan.
- [ ] Uji kontrol dan grafik dengan keyboard dan pada viewport HP. Pastikan tombol sakelar, waktu, pembacaan terakhir, dan grafik mudah ditemukan. Uji grafik selama beberapa siklus isi dan kosongkan agar riwayat tetap runtut dan interaksi responsif.

## 4. Data rangkaian dan regresi V1–V4

- [ ] Versikan JSON bila perlu. Uji simpan, buka, impor, dan ekspor kapasitor, kapasitansi, sambungan, posisi sakelar, dan penempatan probe. Buka file sebagai percobaan baru pada `t = 0` dengan kapasitor mulai dari 0 V.
- [ ] Pulihkan rangkaian dan penyimpanan lokal dari JSON versi 1–3 beserta konfigurasi probe yang didukung. Gunakan fixture dan kotak teks untuk menguji kompatibilitas data.
- [ ] Jalankan kembali contoh DC, contoh semikonduktor, lima mode DMM, dan misi troubleshooting V3–V4 termasuk dua varian LED. Periksa hasil ukur dan pemulihan progres.
- [ ] Verifikasi mode ukur pasif pada rangkaian berkapasitor. Saat suplai masih tersambung, kapasitor masih bertegangan, atau kondisi ukur belum didukung, berikan petunjuk yang sesuai dan kosongkan angka yang tidak sah.

## 5. QA browser, metadata, dan rilis

- [ ] Uji **Isi → Jeda → Langkah → Jalankan → Kosongkan → Ulang dari 0 V** di browser internal pada desktop dan viewport HP. Uji perpindahan sebelum penuh, resistor pengosongan dilepas, perubahan kapasitansi, grafik, serta contoh LED. Gunakan skenario tanpa dialog unggah atau unduh.
- [ ] Verifikasi kedua bahasa, pemasangan dan pelepasan kabel, navigasi keyboard, serta tautan contoh dan tombol Bagikan di lab dan artikel. Periksa `canonical`, `hreflang`, sitemap, dan perilaku persetujuan Analytics yang berlaku di produksi.
- [ ] Jalankan tes otomatis, pemeriksaan sintaks, dan build. Periksa console, lalu catat ukuran viewport, fixture, pembacaan aktual, dan ruang lingkup pengujian.
- [ ] Deploy ke preview Cloudflare Pages. Cocokkan commit dan aset, ulangi alur RC serta contoh LED, dan selesaikan temuan sebelum promosi.
- [ ] Setelah rilis diotorisasi, deploy commit yang lulus preview lewat GitHub dan Cloudflare Pages. Verifikasi alur pengisian dan pengosongan di `ecschema.com`, lalu catat commit produksi, tautan, dan bukti hasil ukur.

## Bukti

- 28 November 2026 WIB. Alur simulasi V5, fixture RC, dan target pembacaan dicatat sebagai dasar implementasi.
