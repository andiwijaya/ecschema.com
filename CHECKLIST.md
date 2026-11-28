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
- [ ] Verifikasi khusus fallback solver untuk matriks singular.
- [x] Verifikasi Hukum Ohm, KCL, KVL, dan konservasi daya dengan toleransi 1e-6 relatif dan 1e-9 absolut.
- [ ] Uji setidaknya 50 komponen dan ukur target kalkulasi <100 ms di browser desktop.

## 2. Workbench dan pengukuran

- [ ] Perpustakaan simbol SVG, pemilihan, penempatan, pemindahan, rotasi, penghapusan, dan edit nilai.
- [ ] Sambungan via dua terminal, cabang ke kabel dengan junction eksplisit, dan persilangan independen.
- [ ] Zoom, pan, undo, redo, dan pintasan keyboard yang relevan.
- [ ] Start, stop, reset, kalkulasi ulang, sakelar, probe, arus cabang, daya, dan peringatan yang jelas.
- [ ] HP bisa membuka contoh, menjalankan, mengubah nilai, dan memakai probe.
- [ ] Verifikasi dua ketukan terminal untuk menambah kabel dan alur pilih lalu hapus kabel di HP.

## 3. Contoh, artikel, dan berbagi

- [ ] Lab baru menampilkan Hukum Ohm siap dijalankan dan tombol Rakit dari nol.
- [x] Enam contoh dengan penjelasan Indonesia–Inggris dan hasil dari solver yang sama.
- [x] Enam artikel bilingual yang menautkan contoh terkait di lab.
- [ ] Tombol Bagikan pada contoh dan artikel dengan tautan spesifik, pilihan salin, dan fallback.

## 4. Penyimpanan lokal

- [ ] Simpan, buka ulang, ganti nama, hapus, dan pertahankan data lintas sesi browser.
- [ ] Ekspor JSON dan impor JSON berversi dengan validasi.
- [ ] Uji putaran JSON lewat fixture atau teks tanpa dialog unggah/unduh yang meminta persetujuan.

## 5. Integrasi situs, SEO, dan Analytics

- [ ] Beranda bilingual, preview lab, navigasi, CTA, dan tautan contoh, dengan halaman lama tetap berfungsi.
- [x] Metadata, canonical, hreflang, Open Graph, sitemap, robots, dan QA tautan internal.
- [x] Buat properti GA4 dan web stream untuk `https://ecschema.com` dengan ID `G-KVN9J2VWMX`.
- [ ] Pasang tag produksi dan verifikasi pemberian izin serta penerimaan page view.
- [ ] Verifikasi status Search Console dan sitemap bila akses tersedia.

## 6. Rilis dan verifikasi

- [x] Tes otomatis unit, numerik, kasus negatif, integrasi, regresi, statis, dan build.
- [ ] QA browser internal desktop dan viewport mobile, termasuk pemeriksaan console.
- [ ] Deploy lewat alur GitHub/Cloudflare yang sudah ada dan periksa commit aktif serta domain produksi.
- [ ] Laporkan hasil numerik, performa, verifikasi rilis, dan keterbatasan.

## Bukti

- Audit awal pada 28 November 2026 WIB. Situs lama aktif di commit `757ce1e`. Konfigurasi Pages awal menerbitkan root repo. Direktori output diperbarui ke `dist/` setelah preview pertama mengonfirmasi masalah rute.
- `node tools/build.mjs` dan `node --test` berhasil. Tes solver mengukur sekitar 1,7 ms untuk 62 komponen di Node, termasuk resistor 1 Ω dan 10 MΩ.
