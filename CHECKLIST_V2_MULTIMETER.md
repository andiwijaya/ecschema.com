# Checklist ECSchema V2 Multimeter Digital

**Status implementasi · 28 November 2026 WIB**

[PRD Multimeter Digital V2](PRD_V2_MULTIMETER.md) · [Checklist rilis V1](CHECKLIST.md)

Centang tiap butir setelah implementasi dan verifikasi terkait selesai. Catat bukti, hasil numerik, dan keterbatasan di bagian terakhir.

## 0. Spesifikasi dan baseline

- [x] Susun PRD untuk tegangan DC, arus DC, resistansi, dan kontinuitas.
- [x] Catat komponen V1 dan kebutuhan adaptor AC ke 12 V DC di roadmap.
- [x] Setujui PRD V2, termasuk pemilihan model ideal, port, dan ambang kontinuitas.
- [x] Konfirmasi baseline produksi dan jalankan build serta suite regresi V1 sebelum mengubah aplikasi.

## 1. Panel, probe, dan model data

- [ ] Tambahkan satu panel DMM per rangkaian dengan empat mode, port COM, V/Ω, A/mA, dan tampilan satuan otomatis.
- [ ] Pasang dan lepas probe merah serta hitam pada terminal atau titik sambung yang sah. Tampilkan probe aktif dan lokasi tiap ujung.
- [ ] Uji port keliru, probe kurang, titik terhapus, titik yang sama, perubahan mode, dan pembacaan saat simulasi berhenti.
- [ ] Hubungkan pemasangan probe dan konfigurasi DMM ke undo, redo, simpan lokal, ganti bahasa, dan JSON skema 2.
- [x] Buka simpanan dan JSON V1 dengan probe lama utuh serta DMM kosong. Uji JSON V1/V2 yang rusak dan pemulihan jika migrasi penyimpanan gagal.

## 2. Tegangan DC

- [x] Hubungkan pembacaan DMM ke beda potensial antartitik dari solver. Verifikasi pemasangan tidak mengubah arus rangkaian.
- [x] Uji `12 V`, `−12 V`, dan `6 V` pada contoh yang sesuai. Uji beda potensial terdefinisi dalam satu pulau mengambang dan pembacaan tak tentu antarpulau.
- [ ] Verifikasi pemasangan probe paralel dan pembaruan hasil saat resistor atau sakelar diubah dari UI.

## 3. Arus DC

- [x] Integrasikan DMM sebagai cabang ideal dengan jatuh tegangan 0 V saat mode, port, dan kedua titik valid.
- [ ] Verifikasi alur putus satu kabel, pasang DMM secara seri, ukur `12 mA`, tukar probe untuk `−12 mA`, dan buka sakelar untuk `0 A`.
- [x] Uji jembatan langsung antara terminal baterai, sumber ideal konflik, dan jalur ideal paralel yang membuat arus DMM tak dapat ditentukan.
- [ ] Verifikasi perubahan mode atau pelepasan probe benar-benar melepas cabang DMM. Uji ulang topologi, peringatan, dan KCL setelah perubahan.

## 4. Resistansi

- [x] Hitung resistansi ekuivalen antartitik dari model pasif sementara. Uji nilai dengan dan tanpa simbol ground.
- [x] Verifikasi `1 kΩ` untuk 470 Ω + 530 Ω seri dan `500 Ω` untuk dua resistor 1 kΩ paralel.
- [x] Uji `0 Ω` pada jalur ideal dan `OL` pada jalur terbuka dengan dua titik uji sah.
- [x] Blokir pengukuran jika terminal baterai terhubung ke jaringan uji. Uji beberapa baterai, satu terminal baterai masih terhubung, dan baterai di jaringan yang terpisah.

## 5. Kontinuitas

- [x] Gunakan perhitungan resistansi yang sama untuk status kontinuitas dan di layar.
- [x] Uji ambang dengan `49 Ω`, `50 Ω`, dan `51 Ω`, serta kabel, sakelar terbuka, dan sakelar tertutup.
- [ ] Uji pesan pada jaringan yang masih terhubung ke suplai. Verifikasi buzzer mengikuti izin suara, mode, status simulasi, dan hasil pengukuran.
- [ ] Verifikasi indikator visual tetap berfungsi dengan suara dimatikan.

## 6. Latihan, aksesibilitas, dan regresi

- [ ] Tambahkan latihan pemasangan dan pengukuran untuk empat mode dalam Bahasa Indonesia dan Inggris.
- [ ] QA browser internal pada desktop dan viewport HP. Uji dua ketukan probe, pemasangan seri, pembacaan panel, fokus keyboard, dan status tanpa mengandalkan warna.
- [ ] Verifikasi ulang enam contoh V1, probe dasar, arus cabang, pemasangan dan pelepasan kabel, penyimpanan lokal, dan tautan Bagikan.
- [ ] Uji putaran simpan dan JSON lewat fixture atau teks tanpa dialog unggah dan unduh yang meminta persetujuan.
- [ ] Ukur kalkulasi DMM pada rangkaian tipikal dengan sedikitnya 50 komponen. Catat waktu, ukuran rangkaian, dan lingkungan uji.
- [ ] Jalankan suite numerik, kasus negatif, tes integrasi, pemeriksaan sintaks, build, dan inspeksi console browser.

## 7. Preview dan rilis

- [ ] Rilis ke preview Cloudflare dan ulangi pengukuran utama, alur HP, serta kompatibilitas data.
- [ ] Selesaikan temuan kritis atau tinggi sebelum mempromosikan versi ke produksi.
- [ ] Setelah rilis V2 diotorisasi, deploy lewat GitHub dan Cloudflare Pages. Verifikasi commit aktif dan keempat mode di domain produksi.
- [ ] Catat hasil akhir dan keterbatasan verifikasi.

## Bukti

- 28 November 2026 WIB. PRD dan checklist disusun dari roadmap produk serta model rangkaian dan solver V1 di repo.
- Baseline produksi `744eabe` menampilkan 12 V, 12 mA, dan 144 mW dari contoh Hukum Ohm melalui browser internal. Build V1 dan 18 tes regresi lulus sebelum perubahan V2.
- Build V2 menghasilkan 22 halaman. Suite awal V2 lulus 33 tes, termasuk empat mode, latihan bilingual, batas kontinuitas, data lama, dan siklus hidup buzzer.
