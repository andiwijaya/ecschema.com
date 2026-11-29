# Checklist pembaruan layout dan layar penuh Virtual Lab ECSchema

**Status** — Layout, alat ukur, katalog, dan Layar penuh tayang. Tangkapan layar kedua panduan sudah diperbarui.

[Lab Indonesia](https://ecschema.com/id/lab/) · [Lab Inggris](https://ecschema.com/en/lab/) · [Latihan resistansi](https://ecschema.com/en/lab/#meter-practice-resistance)

Gunakan checklist ini untuk melacak perbaikan layout di kedua bahasa. Centang butir setelah hasilnya terverifikasi dan catat bukti di bagian akhir.

## 1. Baseline audit

- [x] Audit lab di browser internal pada desktop 1280 × 720 dan viewport HP 390 × 844 serta 320 × 700 dengan build `c5e9b457172c`.
- [x] Konfirmasi isi panel multimeter setinggi 284 px masuk ke area gulir 137 px di desktop. Mode dan port keluar dari tampilan ketika digulir ke tombol probe. Pada HP 320 px, area 128 px menampung isi setinggi 440 px.
- [x] Konfirmasi **Fokus kanvas** memperlebar skema dari 783 menjadi 1.243 px pada latihan resistansi. Tinggi skema tetap 357 px. Kedua daftar latihan dan contoh menempati sekitar 634 px tinggi halaman di bawah ruang kerja desktop.
- [x] Muat latihan dua resistor paralel. Multimeter mula-mula menampilkan **Tegangan DC**. Setelah memilih **Resistansi**, menjalankan simulasi, dan memasang kedua probe, hasilnya **500 Ω**.

## 2. Bilah kerja desktop dan panel alat ukur

- [x] Ringkas bilah kerja. Buat **Jalankan/Jeda**, **Komponen**, **Alat ukur**, **Latihan**, dan **Layar penuh** mudah ditemukan. Sediakan akses ke tindakan rangkaian seperti **Rakit dari nol**, **Buka**, dan **Simpan**.
- [x] Pindahkan pengaturan alat ukur dari area gulir di atas skema ke panel kanan dengan tab **Multimeter** dan **Osiloskop**. Sediakan buka dan tutup panel dari bilah kerja.
- [x] Saat tab Multimeter terbuka, tampilkan **mode**, **port**, **Probe merah**, dan **Probe hitam** bersamaan. Pastikan status probe dan kontrol pelepasannya terbaca tanpa menggulir pengaturan utama.
- [x] Pertahankan bacaan ringkas, satuan, jumlah probe terpasang, dan status pengukuran di tepi kanvas saat panel ditutup. Tampilkan status yang membantu, seperti port yang keliru atau hasil `OL`.
- [x] Pastikan pengguna bisa memilih dan melepas probe osiloskop, melihat grafik, dan kembali ke kanvas dengan mudah.
- [x] Pisahkan perilaku buka dan tutup panel dari status simulasi serta pemilihan probe. Mengecilkan panel saat memasang probe tetap memungkinkan terminal berikutnya diketuk.

## 3. Katalog latihan dan contoh rangkaian

- [x] Tambahkan satu tombol **Latihan** dengan dua tab **Latihan multimeter** dan **Contoh rangkaian**. Katalog tertutup saat lab dibuka biasa dan bisa dibuka kembali dari bilah kerja.
- [x] Pertahankan kartu bergulir horizontal, tombol navigasi, dan tindakan pada kartu seperti **Muat**, **Bagikan**, dan tautan artikel sesuai jenis kartu.
- [x] Setelah memilih **Muat**, tutup katalog dan kembalikan pengguna ke skema. Tampilkan judul latihan aktif dan tombol **Petunjuk** untuk membuka kembali instruksinya.
- [x] Untuk latihan multimeter terpandu, setel mode dan port sesuai latihan saat dimuat. Latihan dua resistor paralel membuka **Resistansi** dengan port **V/Ω** dan kedua probe belum terpasang.
- [x] Pastikan tautan dari pencarian dan panduan membuka tab serta kartu yang dituju. Verifikasi tautan `#meter-practice`, `#meter-practice-resistance`, dan `#examples`, serta tautan yang langsung membuka rangkaian lewat `?circuit=`.

## 4. Tata letak HP

- [x] Tampilkan kanvas sebagai area utama. Gunakan satu panel yang muncul dari bawah pada satu waktu untuk komponen, alat ukur, atau latihan.
- [x] Saat pengguna memilih komponen atau probe, kecilkan panel agar terminal dan kanvas mudah dijangkau. Pastikan tindakan yang sedang dipilih dan bacaan alat ukur tetap terlihat.
- [x] Uji pengaturan utama tanpa area gulir sempit yang menutupi mode, port, atau tombol probe. Sediakan ruang gulir pada daftar komponen dan katalog yang panjang.
- [x] Pastikan tombol penting mudah diketuk, urutan fokus masuk akal, dan halaman bebas luapan horizontal pada layar sempit.

## 5. Mode Layar penuh

- [x] Sediakan **Layar penuh** di desktop dan HP. Kanvas mengisi ruang tampilan yang tersedia bersama kontrol minimum. Sediakan mode isi viewport saat layar penuh bawaan browser tidak tersedia.
- [x] Saat mode aktif, tampilkan **Keluar layar penuh**, **Jalankan/Jeda**, **Geser**, **Zoom**, dan **Paskan rangkaian**. Alat ukur tetap bisa dibuka saat dibutuhkan.
- [x] Tutup katalog serta panel yang sedang tidak dibutuhkan saat masuk Layar penuh. Saat keluar, pulihkan tata letak panel sebelumnya dan kembalikan fokus ke kontrol yang sesuai.
- [x] Pertahankan rangkaian, kabel, pilihan komponen, posisi dan zoom kanvas, probe, serta simulasi saat masuk, keluar, atau mengubah orientasi layar.

## 6. Verifikasi sebelum rilis

- [x] Jalankan tes otomatis serta uji browser internal di kedua bahasa pada desktop 1280 × 720, HP 390 × 844 dan 320 × 700, serta orientasi lanskap HP.
- [x] Buka Multimeter dan verifikasi mode, port, serta kedua kontrol probe tampak bersamaan. Ukur **12 V** pada Hukum Ohm dan **500 Ω** pada latihan dua resistor paralel. Uji juga arus DC, kontinuitas, dan uji dioda sesuai instruksi kartu.
- [x] Uji alur **Latihan → Muat → Petunjuk → pasang probe**. Verifikasi buka dan tutup kedua tab, tautan langsung dari pencarian dan panduan, serta tindakan Bagikan dan artikel.
- [x] Rakit rangkaian dari nol di HP. Pasang, lepas, dan sambung ulang kabel dengan mengetuk terminal. Pastikan membuka panel atau berpindah mode tampilan menjaga pekerjaan di kanvas.
- [x] Uji simulasi berjalan dan bacaan alat ukur saat masuk dan keluar Layar penuh. Catat ukuran kanvas sebelum dan sesudah pada desktop serta HP.
- [x] Uji navigasi keyboard dan akses sentuh. Periksa fokus saat panel dibuka atau ditutup dan pastikan tombol keluar selalu bisa dijangkau.
- [x] Perbarui screenshot Panduan Pemula Indonesia dan Inggris yang memperlihatkan kontrol atau letak panel yang berubah.
- [x] Saat rilis diminta, catat commit, fingerprint build, hasil tes, dan verifikasi ulang alur utama di domain produksi.

## Bukti dan catatan

**29 November 2026 WIB**

- [Rilis produksi layout dan fullscreen](https://github.com/andiwijaya/ecschema.com/commit/c6ee5da162e28662b1361afbae3709badc69e14d) terverifikasi di domain resmi dengan fingerprint `4695f865ff8f`. Seluruh **124 tes otomatis lulus**.
- Di desktop 1280 × 720, mode, port, dan kedua probe terlihat bersamaan. Kanvas berukuran **706 × 437 px** dengan panel alat ukur terbuka dan **1.279 × 539 px** saat mode isi viewport aktif. Bacaan **12 V**, posisi kamera, dan susunan panel bertahan saat keluar.
- Pada HP 320 × 700, kanvas latihan resistansi bertambah dari **287 × 392** menjadi **319 × 443 px**. Pada lanskap 844 × 390, kanvas mengisi **843 × 251 px** dan bacaan tetap **500 Ω**. Browser internal menerapkan mode isi viewport.
- Di HP 390 × 844, panel menutup saat memilih probe dan petunjuk warna probe tetap terlihat. Uji merakit tiga komponen, memasang tiga kabel, melepas satu kabel, dan menyambungkannya kembali berhasil. Status port keliru terlihat saat panel ditutup.
- Latihan menampilkan nilai **500 Ω**, **12 mA**, **0 Ω**, dan **0,7 V**. Probe osiloskop berhasil dilepas dan dipasang kembali. Pencarian dan tautan Panduan membuka katalog, perpindahan tab lewat panah berhasil, Bagikan menampilkan URL contoh, dan Escape mengembalikan fokus ke tombol pembuka.
- Panduan Pemula Indonesia dan Inggris masing-masing memakai 10 tangkapan layar baru dari build lab. Gambar menampilkan tata letak desktop 1280 × 800 dan HP 390 × 844, termasuk panel Alat ukur, Detail, Komponen, pemasangan kabel, serta dialog Simpan dan Buka dengan rangkaian contoh. Proses menggunakan renderer offline dengan profil sementara.
- Build pembaruan tangkapan layar `e05187600752` lulus **124 tes otomatis**. Setiap JPEG berukuran kurang dari 100 KB. [Panduan Pemula Indonesia](https://ecschema.com/id/tutorial/) · [Beginner’s Guide](https://ecschema.com/en/tutorial/)
