# Checklist ECSchema Electronic Virtual Lab V1

Tandai butir setelah implementasi dan verifikasi yang relevan. Lihat bukti dan keterbatasan pengujian di bagian terakhir.

## 0. Audit dan baseline

- [x] Audit struktur repo, halaman yang ada, dan aset yang bisa dipakai kembali.
- [x] Konfirmasi Cloudflare Pages `ecschema-com` membangun produksi dari `main` dan baseline aktif `757ce1e`.
- [x] Jalankan pemeriksaan baseline situs dan tetapkan workflow build.

## 1. Model dan simulasi

- [x] Model rangkaian berversi dengan terminal, kabel, junction, posisi, rotasi, dan probe.
- [x] Topologi eksplisit untuk kabel, ground bersama, junction, dan sakelar ideal.
- [x] Solver MNA untuk baterai tetap 12 V, beberapa sumber, resistor 1 Ω–10 MΩ, dan rangkaian umum.
- [x] Hitung tegangan, arus, daya, arah arus, dan pembacaan probe diferensial yang dapat ditentukan.
- [x] Uji open circuit, floating, ground hilang, baterai korslet, sumber konflik dan redundan, dan data rusak.
- [x] Verifikasi khusus fallback solver untuk matriks singular.
- [x] Verifikasi Hukum Ohm, KCL, KVL, dan konservasi daya dengan toleransi 1e-6 relatif dan 1e-9 absolut.
- [x] Uji setidaknya 50 komponen dan ukur target kalkulasi <100 ms di browser desktop.

## 2. Workbench dan pengukuran

- [x] Perpustakaan simbol SVG, pemilihan, penempatan, pemindahan, rotasi, penghapusan, dan edit nilai.
- [x] Sambungan via dua terminal, cabang ke kabel dengan junction eksplisit, dan persilangan independen.
- [x] Zoom, pan, undo, redo, dan pintasan keyboard yang relevan.
- [x] Start, stop, reset, kalkulasi ulang, sakelar, probe, arus cabang, daya, dan peringatan yang jelas.
- [x] Tampilan HP bisa membuka contoh, menjalankan, mengubah nilai, dan memakai probe.
- [x] Verifikasi dua ketukan terminal untuk menambah kabel dan alur pilih lalu hapus kabel pada viewport HP.

## 3. Contoh, artikel, dan berbagi

- [x] Lab baru menampilkan Hukum Ohm siap dijalankan dan tombol Rakit dari nol.
- [x] Enam contoh dengan penjelasan Indonesia–Inggris dan hasil dari solver yang sama.
- [x] Enam artikel bilingual yang menautkan contoh terkait di lab.
- [x] Tombol Bagikan pada contoh dan artikel dengan tautan spesifik, pilihan salin, dan fallback.

## 4. Penyimpanan lokal

- [x] Simpan, buka ulang, ganti nama, hapus, dan pertahankan data setelah reload browser.
- [x] Ekspor JSON dan impor JSON berversi dengan validasi.
- [x] Uji putaran JSON lewat fixture atau teks tanpa dialog unggah/unduh yang meminta persetujuan.

## 5. Integrasi situs, SEO, dan Analytics

- [x] Ganti hero dan halaman landing lama dengan beranda bilingual yang memuat preview lab, CTA dan tautan contoh. Pertahankan ketiga URL beranda.
- [x] Metadata, canonical, hreflang, Open Graph, sitemap, robots, dan QA tautan internal.
- [x] Buat properti GA4 dan web stream untuk `https://ecschema.com` dengan ID `G-KVN9J2VWMX`.
- [x] Pasang tag produksi dan verifikasi pemberian izin serta penerimaan page view.
- [ ] Verifikasi status Search Console dan sitemap bila akses tersedia.

## 6. Rilis dan verifikasi

- [x] Tes otomatis unit, numerik, kasus negatif, integrasi, regresi, statis, dan build.
- [x] QA browser internal desktop dan viewport mobile, termasuk pemeriksaan console.
- [x] Deploy lewat alur GitHub/Cloudflare yang sudah ada dan periksa commit aktif serta domain produksi.
- [x] Laporkan hasil numerik, performa, verifikasi rilis, dan keterbatasan.

## Bukti

- Audit awal pada 28 November 2026 WIB. Situs lama aktif di commit `757ce1e`. Konfigurasi Pages awal menerbitkan root repo. Direktori output diperbarui ke `dist/` setelah preview pertama mengonfirmasi masalah rute.
- Build menghasilkan 22 halaman. `node --test` lulus 18 dari 18 tes, dan pemeriksaan sintaks JavaScript berhasil. Fixture performa menggunakan 62 komponen, termasuk resistor 1 Ω dan 10 MΩ.
- Pengukuran 62 komponen di browser desktop pada tiga kali kalkulasi adalah 1,9 ms, 0,9 ms dan 0,8 ms. Hasil ini mengukur kalkulasi solver dan validasi model.
- QA browser memakai preview Cloudflare serta viewport sekitar 1265 px dan 375 px. Alur sentuh divalidasi dengan interaksi pointer di viewport HP. Perangkat fisik dan dialog pemilih file serta unduhan OS belum diuji. Putaran JSON melalui teks diverifikasi.
- Versi aplikasi produksi `8500a8a` aktif di Cloudflare Pages dan diuji di `https://ecschema.com/id/lab/`. Beranda Indonesia dan Inggris, tautan Bagikan contoh dan artikel, sitemap 18 URL, serta robots.txt diverifikasi di domain utama.
- GA4 Realtime mencatat dua `page_view` setelah izin Analytics diberikan di browser QA. Pemeriksaan awal dan sesi esensial mengonfirmasi skrip Google tidak dimuat sebelum izin.
- Properti Google Search Console belum tersedia. Pemeriksaan persetujuan otomatis menahan pembuatan properti sampai ada izin khusus pengguna.

### Verifikasi numerik

Nilai referensi dihitung dengan Hukum Ohm dan kombinasi resistansi seri/paralel. Tes juga memeriksa voltase simpul, KCL, KVL dan keseimbangan daya menggunakan toleransi relatif `1e-6` dan absolut `1e-9` dalam satuan SI.

| Contoh | Nilai yang cocok dengan solver |
|---|---|
| Hukum Ohm | R1 12 V, 12 mA, 144 mW |
| Seri | 4 mA, jatuh tegangan R1/R2 4 V dan 8 V |
| Paralel | R1 12 mA, R2 6 mA, arus sumber 18 mA |
| Pembagi tegangan | Probe +6 V dan −6 V saat polaritas dibalik, arus 6 mA |
| Sakelar | 12 mA tertutup, 0 A terbuka |
| Seri–paralel | 8 mA total, 8 V pada R1, 4 V dan 4 mA pada tiap cabang paralel |
