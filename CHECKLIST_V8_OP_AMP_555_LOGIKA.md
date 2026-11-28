# Checklist ECSchema V8 Op-Amp, IC 555, dan Gerbang Logika

**Rencana implementasi · 28 November 2026 WIB**

[Baseline rilis V7](CHECKLIST_V7_INDUKTOR_MOSFET_RELAI.md)

V8 menambahkan op-amp, IC 555, dan gerbang logika ke lab bebas. Latihan utama **LED berkedip dengan IC 555 dan sakelar izin** memperlihatkan keluaran timer dan gerbang AND pada dua kanal osiloskop. Centang tiap butir setelah hasilnya terverifikasi.

## 0. Baseline dan parameter model

- [ ] Cocokkan produksi dengan rilis V7. Catat commit, fingerprint aset, hasil build, dan tes awal. Jalankan driver relai dan periksa arus kumparan, waktu tarik dan lepas, serta penguncian trigger.
- [ ] Tetapkan parameter model edukatif, rentang suplai, satuan, dan perilaku ketika suplai atau masukan di luar rentang. Gunakan suplai 12 V pada fixture di bagian 5. Dokumentasikan asumsi pembatas keluaran, ambang, dan waktu peralihan.
- [ ] Gunakan tegangan dan arus hasil solver sebagai sumber untuk skema, DMM, dan osiloskop. Tetapkan toleransi fixture dan cara menentukan kapan satu siklus penuh siap diukur.

## 1. Komponen dan interaksi lab

- [ ] Tambahkan op-amp, IC 555, dan NOT, AND, OR, NAND, NOR, serta XOR ke palet Bahasa Indonesia dan Inggris. Tampilkan nama dan nomor pin IC 555 pada skema dan panel detail.
- [ ] Hubungkan komponen baru ke alur penempatan, geser, rotasi, hapus, Undo/Redo, pemasangan kabel, dan pemilihan probe. Jaga identitas terminal dan koneksi selama perubahan posisi simbol.
- [ ] Tampilkan status suplai, tegangan pin yang relevan, keadaan keluaran, dan status LOW, HIGH, atau tak terdefinisi. Gunakan label yang tetap terbaca tanpa mengandalkan warna.
- [ ] Uji pemilihan pin yang berdekatan, termasuk kedelapan pin 555, di viewport HP. Pasang kabel dengan dua ketukan, lepas kabel, lalu ulangi dengan keyboard dan periksa fokus yang ditampilkan.

## 2. Op-amp

- [ ] Modelkan masukan non-inverting (+), masukan inverting (−), suplai positif dan negatif, serta keluaran. Gunakan impedansi masukan tinggi dan keluaran yang dibatasi kedua rel suplai. Tetapkan penguatan loop terbuka untuk latihan dengan umpan balik.
- [ ] Implementasikan peralihan pada rangkaian komparator. Uji masukan di bawah, tepat pada, dan di atas referensi. Tentukan perilaku pada titik sama agar hasil pengukuran deterministik.
- [ ] Uji komparator dengan generator sinus dan osiloskop. Bandingkan titik peralihan keluaran dengan saat sinyal melewati tegangan referensi.
- [ ] Uji voltage follower dengan keluaran terhubung ke masukan inverting. Verifikasi bahwa keluaran mengikuti masukan pada rentang kerja fixture dan tetap berada di antara rel suplai.
- [ ] Uji tegangan terhadap referensi yang sah, masukan atau suplai mengambang, suplai terbalik, dan keluaran terhubung ke sumber yang bertentangan. Tampilkan diagnostik jika konfigurasi umpan balik gagal mencapai kondisi yang stabil.

## 3. IC 555

- [ ] Tambahkan delapan terminal GND, TRIG, OUT, RESET, CTRL, THRESHOLD, DISCHARGE, dan VCC. Pakai ambang nominal ⅓ dan ⅔ VCC. Dokumentasikan perlakuan terminal CTRL saat dibiarkan terbuka dan saat dihubungkan.
- [ ] Modelkan keadaan latch dari TRIG dan THRESHOLD serta jalur DISCHARGE ke GND. Tetapkan RESET aktif-rendah sebagai prioritas. Uji keluaran dan jalur DISCHARGE pada kedua keadaan serta saat suplai putus.
- [ ] Implementasikan astabil dengan jaringan R–C eksternal. Hitung transisi dari tegangan kapasitor yang diselesaikan solver. Uji pengisian dari 0 V, siklus berulang antara ambang, dan perubahan periode setelah R atau C diubah.
- [ ] Implementasikan monostabil dengan jaringan R–C eksternal. Uji satu tepi pemicu turun, pulsa berulang, pemicu yang ditahan, serta RESET saat pulsa masih aktif. Tetapkan dan dokumentasikan respons terhadap pemicu tambahan selama pulsa aktif.
- [ ] Deteksi persilangan ambang dalam langkah simulasi dan sesuaikan pengambilan sampel supaya durasi HIGH dan LOW tetap akurat. Pertahankan kontinuitas tegangan kapasitor pada tepi dan simpan sampel sebelum serta sesudah tepi ideal pada cap waktu yang sama.
- [ ] Aktifkan kontrol Jalankan, Jeda, Langkah, dan Ulang untuk rangkaian timer. Uji bahwa Jeda mempertahankan waktu dan keadaan, sementara Ulang mengembalikan waktu, kapasitor, dan latch ke keadaan awal contoh.
- [ ] Uji nilai R dan C di batas rentang yang didukung, input yang mengambang, RESET yang berubah, dan tegangan suplai yang tidak sah. Pastikan batas riwayat dan sublangkah menjaga lab responsif saat osiloskop menampilkan kedua kanal.

## 4. Gerbang logika

- [ ] Modelkan NOT dengan satu masukan dan lima gerbang lainnya dengan dua masukan. Definisikan LOW dan HIGH relatif terhadap suplai. Target awal model adalah LOW sampai 30% VCC dan HIGH mulai 70% VCC. Tampilkan kondisi tak terdefinisi di antaranya dan saat pin belum memiliki referensi.
- [ ] Uji seluruh tabel kebenaran enam gerbang. Cocokkan label LOW/HIGH, tegangan keluaran, dan LED pada perubahan setiap masukan.
- [ ] Uji perambatan melalui beberapa gerbang dalam satu waktu simulasi. Selesaikan rangkaian kombinasi secara deterministik tanpa ketergantungan pada urutan penempatan gerbang.
- [ ] Uji gerbang yang kehilangan suplai, keluaran yang bertentangan, dan umpan balik logika yang tidak mencapai keadaan stabil. Tampilkan status yang dapat ditelusuri ke komponen terkait.
- [ ] Hubungkan keluaran 555 ke masukan AND dan keluaran AND ke LED melalui resistor pembatas. Uji sambungan campuran digital dan analog dengan DMM dan osiloskop pada referensi yang sama.

## 5. Latihan dan angka acuan

Latihan utama memakai suplai **12 V**, `R_A = 10 kΩ`, `R_B = 47 kΩ`, dan `C = 10 µF`. Hubungkan OUT 555 ke masukan A gerbang AND dan sakelar izin dengan pull-down ke masukan B. Hubungkan keluaran AND ke LED melalui resistor 2,2 kΩ. Pasang CH1 di OUT 555 dan CH2 di keluaran AND dengan referensi ground yang sama. Mulai dengan sakelar izin aktif.

1. Jalankan simulasi sampai dua siklus penuh terlihat. Gunakan 200 ms/div dan trigger CH1 pada tepi naik di 6 V. Bandingkan pulsa CH1, pulsa CH2, dan LED.
2. Jeda saat CH1 HIGH dan matikan sakelar izin. CH2 turun ke LOW, LED padam, dan fase 555 tetap berjalan dari titik yang sama setelah simulasi dilanjutkan. Nyalakan kembali izin dan amati CH2 mengikuti CH1.
3. Ulangi dengan kapasitor 20 µF. Gunakan skala waktu yang memuat sedikitnya dua siklus penuh dan bandingkan periode serta kecepatan kedip.

| Fixture | Titik uji | Target analitis |
| --- | --- | --- |
| 555 astabil, 10 kΩ, 47 kΩ, 10 µF | Pengisian pertama dan siklus stabil pada 12 V | HIGH pertama ≈ 626,2 ms dari 0 V ke 8 V. Pada siklus stabil, kapasitor bergerak antara 4 dan 8 V. HIGH ≈ 395,1 ms, LOW ≈ 325,8 ms, periode ≈ 720,9 ms, frekuensi ≈ 1,387 Hz, duty cycle ≈ 54,8% |
| 555 astabil dengan C 20 µF | Siklus stabil dengan resistor yang sama | Periode ≈ 1.441,7 ms, frekuensi ≈ 0,694 Hz, duty cycle ≈ 54,8% |
| Driver LED dengan izin | CH1 HIGH, sakelar izin aktif lalu mati | CH2 berubah dari HIGH ke LOW pada saat izin dimatikan. Arus LED sekitar 4,55 mA saat HIGH dan 0 mA saat LOW untuk keluaran ideal 12 V dan model LED V4 |
| 555 monostabil, 100 kΩ dan 10 µF | Pemicu turun di bawah 4 V dengan kapasitor mulai dari 0 V | Satu pulsa HIGH sekitar 1.098,6 ms sampai kapasitor mencapai 8 V |
| Komparator dan voltage follower | Masukan 4 V serta 8 V, suplai 0–12 V, referensi komparator 6 V | Komparator mendekati 0 V dan 12 V. Voltage follower mendekati 4 V dan 8 V |

- [ ] Jadikan **LED berkedip dengan IC 555 dan sakelar izin** contoh utama di katalog. Muat rangkaian, probe, dan pengaturan awal agar percobaan langsung bisa dijalankan.
- [ ] Verifikasi perubahan izin ketika CH1 HIGH dan LOW. Periksa bahwa pelepasan dan pemasangan kembali izin mengubah CH2 dan LED tanpa mereset fase CH1. Simpan transisi CH2 untuk pemeriksaan pada grafik.
- [ ] Tampilkan periode dan frekuensi dari osiloskop, serta lebar pulsa dan duty cycle dari sampel solver. Cocokkan hasil dengan `t_HIGH = (R_A + R_B) × C × ln(2)` dan `t_LOW = R_B × C × ln(2)` untuk siklus stabil.
- [ ] Sediakan contoh pendukung **Pulsa tunggal 555**, **Komparator op-amp**, **Voltage follower**, dan **Tabel kebenaran gerbang logika**. Gunakan instruksi yang bisa diikuti dari keadaan awal hingga pengukuran.
- [ ] Jalankan fixture otomatis dan QA browser. Gunakan toleransi awal ±0,05 V untuk tegangan, ±0,10 mA untuk arus LED, ±2% untuk periode, frekuensi, dan lebar pulsa, serta ±1 poin persentase untuk duty cycle. Verifikasi bahwa pengukuran periodik melewati fase awal pengisian dari 0 V.
- [ ] Terbitkan artikel Bahasa Indonesia dan Inggris untuk tiap contoh. Pada artikel latihan utama, jelaskan peran R–C, sakelar izin, CH1, dan CH2, serta cara membedakan perubahan periode dari terhentinya pulsa ke LED.

## 6. Penyimpanan, regresi, dan QA

- [ ] Simpan komponen, parameter, kabel, dan pengaturan probe dengan skema JSON yang diperbarui. Uji buka ulang, impor/ekspor melalui kotak teks, migrasi JSON versi 1–6, dan penyimpanan lokal lama. Buka ulang pada waktu 0 dengan keadaan awal yang ditetapkan contoh.
- [ ] Jalankan regresi rangkaian DC, lima mode DMM, misi troubleshooting V3–V4, grafik RC V5, generator dan osiloskop V6, serta RL, MOSFET, dan driver relai V7.
- [ ] Uji kelima contoh V8 dalam kedua bahasa di browser internal pada desktop dan viewport HP 390 × 844. Periksa kontrol izin, trigger dan skala, status logika, akses keyboard, serta console. Gunakan kotak teks untuk pengujian JSON.
- [ ] Periksa penggunaan simulasi saat probe dipindah, kabel dilepas atau dipasang ulang, dan pengaturan berubah. Pastikan perubahan mengarah ke akuisisi yang sesuai dan pembacaan lama diberi status ketika masih ditampilkan.
- [ ] Jalankan tes otomatis, pemeriksaan sintaks, dan build. Catat versi skema, commit, fingerprint aset, viewport, hasil ukur aktual, dan batas model yang memengaruhi interpretasi.

## 7. Publikasi dan rilis

- [ ] Verifikasi tautan langsung dan tombol Bagikan pada semua contoh V8 di lab dan artikel. Pastikan latihan LED berkedip dengan sakelar izin mudah ditemukan di katalog.
- [ ] Periksa judul, deskripsi, canonical, `hreflang`, sitemap, dan panel persetujuan Analytics di produksi. Catat cakupan verifikasi Analytics.
- [ ] Deploy preview Cloudflare Pages dan cocokkan commit serta aset. Uji ulang latihan utama dengan izin aktif dan mati serta perubahan nilai kapasitor. Perbaiki temuan dan verifikasi ulang.
- [ ] Setelah implementasi dan deploy diotorisasi, promosikan commit yang lulus preview. Buka tautan publik kelima contoh dan ulangi alur utama di `ecschema.com`. Catat hasil ukur dan bukti rilis di bawah.

## Bukti

- Baseline rujukan V7 menggunakan commit [`65385ed`](https://github.com/andiwijaya/ecschema.com/commit/65385ed2664eb24d87da0b841a5d543b03bc47e5), aset lab `b9c7b5b6ead2`, dan 81 tes lulus menurut catatan rilis V7. Cocokkan kembali saat implementasi dimulai.
- 28 November 2026 WIB. Cakupan latihan V8 dan angka acuan analitis dicatat untuk tahap implementasi.
