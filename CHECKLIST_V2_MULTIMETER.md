# Checklist ECSchema V2 Multimeter Digital

**Rilis produksi terverifikasi · 28 November 2026 WIB**

[PRD Multimeter Digital V2](PRD_V2_MULTIMETER.md) · [Checklist rilis V1](CHECKLIST.md)

Centang tiap butir setelah implementasi dan verifikasi terkait selesai. Catat bukti, hasil numerik, dan keterbatasan di bagian terakhir.

## 0. Spesifikasi dan baseline

- [x] Susun PRD untuk tegangan DC, arus DC, resistansi, dan kontinuitas.
- [x] Catat komponen V1 dan kebutuhan adaptor AC ke 12 V DC di roadmap.
- [x] Setujui PRD V2, termasuk pemilihan model ideal, port, dan ambang kontinuitas.
- [x] Konfirmasi baseline produksi dan jalankan build serta suite regresi V1 sebelum mengubah aplikasi.

## 1. Panel, probe, dan model data

- [x] Tambahkan satu panel DMM per rangkaian dengan empat mode, port COM, V/Ω, A/mA, dan tampilan satuan otomatis.
- [x] Pasang dan lepas probe merah serta hitam pada terminal atau titik sambung yang sah. Tampilkan probe aktif dan lokasi tiap ujung.
- [x] Uji port keliru, probe kurang, titik terhapus, titik yang sama, perubahan mode, dan pembacaan saat simulasi berhenti.
- [x] Hubungkan pemasangan probe dan konfigurasi DMM ke undo, redo, simpan lokal, ganti bahasa, dan JSON skema 2.
- [x] Buka simpanan dan JSON V1 dengan probe lama utuh serta DMM kosong. Uji JSON V1/V2 yang rusak dan pemulihan jika migrasi penyimpanan gagal.

## 2. Tegangan DC

- [x] Hubungkan pembacaan DMM ke beda potensial antartitik dari solver. Verifikasi pemasangan tidak mengubah arus rangkaian.
- [x] Uji `12 V`, `−12 V`, dan `6 V` pada contoh yang sesuai. Uji beda potensial terdefinisi dalam satu pulau mengambang dan pembacaan tak tentu antarpulau.
- [x] Verifikasi pemasangan probe paralel dan pembaruan hasil saat resistor atau sakelar diubah dari UI.

## 3. Arus DC

- [x] Integrasikan DMM sebagai cabang ideal dengan jatuh tegangan 0 V saat mode, port, dan kedua titik valid.
- [x] Verifikasi alur putus satu kabel, pasang DMM secara seri, ukur `12 mA`, tukar probe untuk `−12 mA`, dan buka sakelar untuk `0 A`.
- [x] Uji jembatan langsung antara terminal baterai, sumber ideal konflik, dan jalur ideal paralel yang membuat arus DMM tak dapat ditentukan.
- [x] Verifikasi perubahan mode atau pelepasan probe benar-benar melepas cabang DMM. Uji ulang topologi, peringatan, dan KCL setelah perubahan.

## 4. Resistansi

- [x] Hitung resistansi ekuivalen antartitik dari model pasif sementara. Uji nilai dengan dan tanpa simbol ground.
- [x] Verifikasi `1 kΩ` untuk 470 Ω + 530 Ω seri dan `500 Ω` untuk dua resistor 1 kΩ paralel.
- [x] Uji `0 Ω` pada jalur ideal dan `OL` pada jalur terbuka dengan dua titik uji sah.
- [x] Blokir pengukuran jika terminal baterai terhubung ke jaringan uji. Uji beberapa baterai, satu terminal baterai masih terhubung, dan baterai di jaringan yang terpisah.

## 5. Kontinuitas

- [x] Gunakan perhitungan resistansi yang sama untuk status kontinuitas dan di layar.
- [x] Uji ambang dengan `49 Ω`, `50 Ω`, dan `51 Ω`, serta kabel, sakelar terbuka, dan sakelar tertutup.
- [x] Uji pesan pada jaringan yang masih terhubung ke suplai. Verifikasi buzzer mengikuti izin suara, mode, status simulasi, dan hasil pengukuran.
- [x] Verifikasi indikator visual tetap berfungsi dengan suara dimatikan.

## 6. Latihan, aksesibilitas, dan regresi

- [x] Tambahkan latihan pemasangan dan pengukuran untuk empat mode dalam Bahasa Indonesia dan Inggris.
- [x] QA browser internal pada desktop dan viewport HP. Uji dua ketukan probe, pemasangan seri, pembacaan panel, fokus keyboard, dan status tanpa mengandalkan warna.
- [x] Verifikasi ulang enam contoh V1, probe dasar, arus cabang, pemasangan dan pelepasan kabel, penyimpanan lokal, dan tautan Bagikan.
- [x] Uji putaran simpan dan JSON lewat fixture atau teks tanpa dialog unggah dan unduh yang meminta persetujuan.
- [x] Ukur kalkulasi DMM pada rangkaian tipikal dengan sedikitnya 50 komponen. Catat waktu, ukuran rangkaian, dan lingkungan uji.
- [x] Jalankan suite numerik, kasus negatif, tes integrasi, pemeriksaan sintaks, build, dan inspeksi console browser.

## 7. Preview dan rilis

- [x] Rilis ke preview Cloudflare dan ulangi pengukuran utama, alur HP, serta kompatibilitas data.
- [x] Selesaikan temuan kritis atau tinggi sebelum mempromosikan versi ke produksi.
- [x] Deploy lewat GitHub dan Cloudflare Pages. Verifikasi commit aktif dan keempat mode di domain produksi.
- [x] Catat hasil akhir dan keterbatasan verifikasi.

## Bukti

- 28 November 2026 WIB. PRD dan checklist disusun dari roadmap produk serta model rangkaian dan solver V1 di repo.
- Baseline produksi `744eabe` menampilkan 12 V, 12 mA, dan 144 mW dari contoh Hukum Ohm melalui browser internal. Build V1 dan 18 tes regresi lulus sebelum perubahan V2.
- Build V2 menghasilkan 22 halaman. Suite awal V2 lulus 33 tes, termasuk empat mode, latihan bilingual, batas kontinuitas, data lama, dan siklus hidup buzzer.
- Browser internal memverifikasi tegangan ±12 V, arus seri ±12 mA dan 0 A setelah sakelar dibuka, resistansi paralel 500 Ω, serta kontinuitas 0 Ω dan `OL` pada sakelar. Uji juga memverifikasi pesan port keliru, korslet tanpa angka arus, status putus suplai, dan mulai serta berhentinya Web Audio berdasarkan status rangkaian.
- Fixture 62 komponen di browser desktop 1265 × 720 menggunakan 60 resistor seri 1 kΩ dan 2 kΩ berselang-seling, sebuah baterai, dan ground. Mode resistansi dengan baterai terpisah membaca 90 kΩ dengan waktu 2,3 ms, 2,4 ms, dan 1,9 ms. Mode arus dengan baterai terhubung melalui DMM membaca 133,33 µA dengan waktu 1,5 ms, 1,8 ms, dan 1,1 ms.
- QA penyimpanan memakai simpan lokal dan putaran JSON melalui teks. QA HP memakai viewport 375 × 844 pada browser internal. HP fisik, audio dari pengeras suara fisik, serta dialog unggah dan unduh sistem operasi berada di luar verifikasi ini.
- Perbaikan hasil QA memindahkan pembacaan DMM tepat di atas kanvas pada HP. Uji ulang menunjukkan 12 V tetap terlihat setelah dua probe dipasang, editor kabel V1 kembali membaca 12 mA setelah disambung ulang, dan tampilan tanpa overflow horizontal pada lebar konten 345 px dan 375 px.
- Aplikasi produksi `d1f24a9` melayani aset `3a7cd96a8fbc`. Di `https://ecschema.com/id/lab/`, browser internal memverifikasi 12 V, arus seri 12 mA, resistansi paralel 500 Ω, serta 0 Ω dan `OL` pada latihan kontinuitas. Console tidak mencatat error saat pengujian tersebut.
