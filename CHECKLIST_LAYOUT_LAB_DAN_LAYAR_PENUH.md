# Checklist pembaruan layout dan layar penuh Virtual Lab ECSchema

**Status** — Audit selesai. Implementasi belum dimulai.

[Lab Indonesia](https://ecschema.com/id/lab/) · [Lab Inggris](https://ecschema.com/en/lab/) · [Latihan resistansi](https://ecschema.com/en/lab/#meter-practice-resistance)

Gunakan checklist ini untuk melacak perbaikan layout di kedua bahasa. Centang butir setelah hasilnya terverifikasi dan catat bukti di bagian akhir.

## 1. Baseline audit

- [x] Audit lab di browser internal pada desktop 1280 × 720 dan viewport HP 390 × 844 serta 320 × 700 dengan build `c5e9b457172c`.
- [x] Konfirmasi isi panel multimeter setinggi 284 px masuk ke area gulir 137 px di desktop. Mode dan port keluar dari tampilan ketika digulir ke tombol probe. Pada HP 320 px, area 128 px menampung isi setinggi 440 px.
- [x] Konfirmasi **Fokus kanvas** memperlebar skema dari 783 menjadi 1.243 px pada latihan resistansi. Tinggi skema tetap 357 px. Kedua daftar latihan dan contoh menempati sekitar 634 px tinggi halaman di bawah ruang kerja desktop.
- [x] Muat latihan dua resistor paralel. Multimeter mula-mula menampilkan **Tegangan DC**. Setelah memilih **Resistansi**, menjalankan simulasi, dan memasang kedua probe, hasilnya **500 Ω**.

## 2. Bilah kerja desktop dan panel alat ukur

- [ ] Ringkas bilah kerja. Buat **Jalankan/Jeda**, **Komponen**, **Alat ukur**, **Latihan**, dan **Layar penuh** mudah ditemukan. Sediakan akses ke tindakan rangkaian seperti **Rakit dari nol**, **Buka**, dan **Simpan**.
- [ ] Pindahkan pengaturan alat ukur dari area gulir di atas skema ke panel kanan dengan tab **Multimeter** dan **Osiloskop**. Sediakan buka dan tutup panel dari bilah kerja.
- [ ] Saat tab Multimeter terbuka, tampilkan **mode**, **port**, **Probe merah**, dan **Probe hitam** bersamaan. Pastikan status probe dan kontrol pelepasannya terbaca tanpa menggulir pengaturan utama.
- [ ] Pertahankan bacaan ringkas, satuan, jumlah probe terpasang, dan status pengukuran di tepi kanvas saat panel ditutup. Tampilkan status yang membantu, seperti port yang keliru atau hasil `OL`.
- [ ] Pastikan pengguna bisa memilih dan melepas probe osiloskop, melihat grafik, dan kembali ke kanvas dengan mudah.
- [ ] Pisahkan perilaku buka dan tutup panel dari status simulasi serta pemilihan probe. Mengecilkan panel saat memasang probe tetap memungkinkan terminal berikutnya diketuk.

## 3. Katalog latihan dan contoh rangkaian

- [ ] Tambahkan satu tombol **Latihan** dengan dua tab **Latihan multimeter** dan **Contoh rangkaian**. Katalog tertutup saat lab dibuka biasa dan bisa dibuka kembali dari bilah kerja.
- [ ] Pertahankan kartu bergulir horizontal, tombol navigasi, dan tindakan pada kartu seperti **Muat**, **Bagikan**, dan tautan artikel sesuai jenis kartu.
- [ ] Setelah memilih **Muat**, tutup katalog dan kembalikan pengguna ke skema. Tampilkan judul latihan aktif dan tombol **Petunjuk** untuk membuka kembali instruksinya.
- [ ] Untuk latihan multimeter terpandu, setel mode dan port sesuai latihan saat dimuat. Latihan dua resistor paralel membuka **Resistansi** dengan port **V/Ω** dan kedua probe belum terpasang.
- [ ] Pastikan tautan dari pencarian dan panduan membuka tab serta kartu yang dituju. Verifikasi tautan `#meter-practice`, `#meter-practice-resistance`, dan `#examples`, serta tautan yang langsung membuka rangkaian lewat `?circuit=`.

## 4. Tata letak HP

- [ ] Tampilkan kanvas sebagai area utama. Gunakan satu panel yang muncul dari bawah pada satu waktu untuk komponen, alat ukur, atau latihan.
- [ ] Saat pengguna memilih komponen atau probe, kecilkan panel agar terminal dan kanvas mudah dijangkau. Pastikan tindakan yang sedang dipilih dan bacaan alat ukur tetap terlihat.
- [ ] Uji pengaturan utama tanpa area gulir sempit yang menutupi mode, port, atau tombol probe. Sediakan ruang gulir pada daftar komponen dan katalog yang panjang.
- [ ] Pastikan tombol penting mudah diketuk, urutan fokus masuk akal, dan halaman bebas luapan horizontal pada layar sempit.

## 5. Mode Layar penuh

- [ ] Sediakan **Layar penuh** di desktop dan HP. Kanvas mengisi ruang tampilan yang tersedia bersama kontrol minimum. Sediakan mode isi viewport saat layar penuh bawaan browser tidak tersedia.
- [ ] Saat mode aktif, tampilkan **Keluar layar penuh**, **Jalankan/Jeda**, **Geser**, **Zoom**, dan **Paskan rangkaian**. Alat ukur tetap bisa dibuka saat dibutuhkan.
- [ ] Tutup katalog serta panel yang sedang tidak dibutuhkan saat masuk Layar penuh. Saat keluar, pulihkan tata letak panel sebelumnya dan kembalikan fokus ke kontrol yang sesuai.
- [ ] Pertahankan rangkaian, kabel, pilihan komponen, posisi dan zoom kanvas, probe, serta simulasi saat masuk, keluar, atau mengubah orientasi layar.

## 6. Verifikasi sebelum rilis

- [ ] Jalankan tes otomatis serta uji browser internal di kedua bahasa pada desktop 1280 × 720, HP 390 × 844 dan 320 × 700, serta orientasi lanskap HP.
- [ ] Buka Multimeter dan verifikasi mode, port, serta kedua kontrol probe tampak bersamaan. Ukur **12 V** pada Hukum Ohm dan **500 Ω** pada latihan dua resistor paralel. Uji juga arus DC, kontinuitas, dan uji dioda sesuai instruksi kartu.
- [ ] Uji alur **Latihan → Muat → Petunjuk → pasang probe**. Verifikasi buka dan tutup kedua tab, tautan langsung dari pencarian dan panduan, serta tindakan Bagikan dan artikel.
- [ ] Rakit rangkaian dari nol di HP. Pasang, lepas, dan sambung ulang kabel dengan mengetuk terminal. Pastikan membuka panel atau berpindah mode tampilan menjaga pekerjaan di kanvas.
- [ ] Uji simulasi berjalan dan bacaan alat ukur saat masuk dan keluar Layar penuh. Catat ukuran kanvas sebelum dan sesudah pada desktop serta HP.
- [ ] Uji navigasi keyboard dan akses sentuh. Periksa fokus saat panel dibuka atau ditutup dan pastikan tombol keluar selalu bisa dijangkau.
- [ ] Perbarui screenshot Panduan Pemula Indonesia dan Inggris yang memperlihatkan kontrol atau letak panel yang berubah.
- [ ] Saat rilis diminta, catat commit, fingerprint build, hasil tes, dan verifikasi ulang alur utama di domain produksi.

## Bukti dan catatan

Tambahkan tanggal, build, perangkat atau viewport, langkah uji, hasil, dan referensi tangkapan layar setelah setiap tahap. Catat butir yang belum lulus agar bisa diuji ulang secara langsung.
