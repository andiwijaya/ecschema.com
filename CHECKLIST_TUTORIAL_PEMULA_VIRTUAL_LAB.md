# Checklist implementasi Panduan Pemula Virtual Lab ECSchema

**Terverifikasi di produksi pada 29 November 2026**

[Baseline rilis V11](CHECKLIST_V11_OSILATOR_DAN_FUNGSI_TRANSISTOR.md) · [Artikel Hukum Ohm](https://ecschema.com/id/circuits/ohms-law/) · [Contoh Hukum Ohm di lab](https://ecschema.com/id/lab/?circuit=ohms-law)

Panduan ini membantu pengunjung baru menjalankan Hukum Ohm, mengukur tegangan, mengubah resistansi, dan merakit rangkaian sederhana. Pengunjung mencapai panduan dalam satu klik dari beranda dan bisa berpindah ke lab pada contoh yang dipakai di langkah pertama. Centang setiap butir setelah hasilnya terverifikasi.

## 1. Halaman dan isi tutorial

- [x] Buat halaman `/id/tutorial/` dan `/en/tutorial/`. Gunakan judul **Panduan Pemula Virtual Lab** dan **Virtual Lab Beginner’s Guide**. Tautkan kedua versi lewat pengalih bahasa.
- [x] Tempatkan tombol **Coba Hukum Ohm di Lab** di awal panduan. Buka `/id/lab/?circuit=ohms-law` atau padanannya dalam bahasa Inggris sesuai bahasa halaman.
- [x] Tulis lima langkah dengan label kontrol yang sama seperti di lab. Sertakan hasil ukur yang bisa dicocokkan pada langkah kedua dan ketiga.
- [x] Berikan tautan **Latihan multimeter** pada akhir panduan. Sisipkan tautan ke artikel Hukum Ohm untuk pembaca yang ingin melihat perhitungannya.

| Langkah | Alur dan hasil yang diperiksa | Tangkapan layar |
| --- | --- | --- |
| 1. Jalankan contoh pertama | Buka Hukum Ohm, kenali B1 dan R1, lalu pilih **Jalankan**. | Tampilan awal dan tombol Jalankan. |
| 2. Ukur tegangan | Pilih **Tegangan DC** di multimeter. Pasang probe merah V/Ω di sisi resistor yang menuju positif baterai dan probe hitam COM di sisi yang menuju negatif. Layar multimeter menampilkan **12 V**. | Kedua terminal probe, mode multimeter, dan hasil 12 V. |
| 3. Ubah resistor | Pilih R1. Ubah **1 kΩ menjadi 2 kΩ** dan pilih **Terapkan**. Panel pengukuran memperlihatkan arus turun dari **12 mA ke 6 mA**. | Kolom nilai dan satuan R1, tombol Terapkan, serta hasil arus di panel. |
| 4. Rakit dari nol | Letakkan baterai, resistor, serta ground. Sambungkan terminal untuk membentuk lintasan tertutup. Pilih satu kabel, hapus, lalu sambungkan kembali dengan mengetuk dua terminal. | Di HP, tampilkan terminal pertama dan kedua, kabel terpilih beserta kontrol hapus, dan rangkaian setelah tersambung kembali. |
| 5. Simpan dan lanjut | Simpan rangkaian lewat dialog lokal, buka ulang, lalu gunakan tautan **Latihan multimeter**. | Tombol Simpan dan tampilan konfirmasi atau daftar rangkaian lokal. |

## 2. Tangkapan layar dan keterbacaan

- [x] Ambil screenshot dari lab yang berjalan pada build rilis yang direncanakan. Pakai rangkaian contoh dan bahasa yang sesuai dengan halaman tutorial.
- [x] Ambil tampilan desktop untuk Jalankan, multimeter, edit resistor, dan penyimpanan. Ambil versi HP **390 × 844** untuk probe, pemasangan kabel, pelepasan kabel, dan penyambungan ulang.
- [x] Tandai kontrol dan terminal yang dibahas. Tambahkan keterangan gambar dan teks alternatif dalam masing-masing bahasa. Jelaskan tindakan dan hasil ukur juga dalam teks langkah.
- [x] Kompres gambar dan simpan bersama aset situs. Pastikan gambar tetap jelas saat diperbesar, teks panel terbaca, dan halaman HP dapat digulir vertikal tanpa luapan horizontal.

## 3. Promo beranda dan tautan di lab

- [x] Tambahkan satu kartu promo di bawah hero dan sebelum daftar contoh rangkaian, dalam kedua bahasa. Gunakan judul **Baru pertama kali di Virtual Lab?**, cuplikan screenshot pengukuran, dan tombol **Buka Panduan Pemula**.
- [x] Tambahkan tautan **Panduan Pemula** dekat judul lab. Verifikasi tujuan tautan dari lab kosong dan dari tautan langsung sebuah contoh.
- [x] Uji alur **Beranda → Panduan → Coba Hukum Ohm di Lab** pada desktop dan HP. Periksa urutan fokus keyboard, lokasi promo, dan bahasa tujuan setiap tautan.

## 4. Bagikan dan SEO

- [x] Tambahkan tombol **Bagikan** di kedua halaman tutorial memakai dialog berbagi ECSchema. Dialog menampilkan URL kanonis versi bahasa aktif, aksi salin tautan, dan opsi berbagi bawaan perangkat jika tersedia.
- [x] Uji URL untuk halaman Bahasa Indonesia dan Inggris. Verifikasi link yang dibuka dari sesi baru mencapai panduan dalam bahasa yang dipilih. Uji keberhasilan salin dan pemilihan teks sebagai fallback melalui fixture otomatis, serta pembukaan dialog dan penutupan dengan Escape di browser internal.
- [x] Tetapkan judul dan deskripsi unik per bahasa, canonical yang menunjuk ke masing-masing versi, serta `hreflang` dua arah dengan `x-default` mengikuti konvensi situs.
- [x] Tambahkan metadata Open Graph dengan judul, deskripsi, URL, dan screenshot yang sesuai untuk pratinjau tautan.
- [x] Masukkan kedua URL ke sitemap dan periksa tautan internal dari beranda, lab, dan artikel Hukum Ohm. Verifikasi halaman tutorial dapat diakses untuk perayapan dan gambar berhasil dimuat.

## 5. Google Analytics

- [x] Gunakan properti GA4 dan mekanisme persetujuan ECSchema yang sudah ada. Verifikasi `page_view` untuk masing-masing URL tutorial melalui tag situs.
- [x] Catat `tutorial_promo_click` ketika pengunjung menekan CTA promo di beranda. Catat `tutorial_lab_open` ketika pengunjung menekan **Coba Hukum Ohm di Lab** pada halaman tutorial.
- [x] Kirim bahasa halaman sebagai parameter agregat dari nilai `id` atau `en`. Verifikasi satu klik tercatat satu kali dan event berhasil dikirim saat tautan langsung berpindah halaman.
- [x] Uji sesi sebelum memilih, **Hanya yang esensial**, **Izinkan Analytics**, dan pencabutan izin. Verifikasi event hanya dikirim di domain produksi dengan persetujuan aktif.
- [x] Setelah deploy diotorisasi, cek penerimaan `page_view` dan kedua event melalui GA4 Realtime atau DebugView dengan sesi QA berizin. Catat waktu uji, event yang terlihat, bahasa, serta hasil pengujian sebelum dan sesudah persetujuan.

## 6. QA dan rilis

- [x] Jalankan seluruh panduan dari sesi baru di browser internal pada desktop dan HP 390 × 844 dalam dua bahasa. Cocokkan screenshot dengan tindakan aktual, hasil **12 V**, perubahan arus **12 → 6 mA**, serta alur pasang, hapus, dan pasang kembali kabel.
- [x] Verifikasi penyimpanan lokal dengan rangkaian contoh QA. Gunakan kotak teks jika pengujian memerlukan impor atau ekspor JSON.
- [x] Jalankan tes tautan, aset gambar, metadata, event, dan regresi situs. Catat hasil, jumlah halaman serta URL sitemap, dan fingerprint build.
- [x] Setelah implementasi diotorisasi, verifikasi preview Cloudflare Pages. Setelah rilis produksi diotorisasi, deploy build yang lolos pengujian dan ulangi alur beranda, panduan, Bagikan, serta Coba di Lab pada domain resmi.

## Bukti

- [Panduan Bahasa Indonesia](https://ecschema.com/id/tutorial/) dan [English Beginner’s Guide](https://ecschema.com/en/tutorial/) tayang melalui [commit rilis](https://github.com/andiwijaya/ecschema.com/commit/35277378a614ff3ce13bb0330c739421fc87b74a). Cloudflare Pages mencatat status **success** untuk [preview](https://e24a9464.ecschema-com.pages.dev/) dan deployment produksi. Browser internal memblokir akses langsung ke domain preview. Alur interaktif diuji di domain resmi dengan fingerprint `5b37ebfe40d7`.
- Build menghasilkan **94 halaman**, **90 URL sitemap**, dan 50 aset dengan fingerprint. Kedua tutorial mengembalikan halaman yang dapat dirayapi, memiliki canonical dan hreflang dua arah, serta memakai screenshot multimeter berbahasa sesuai halaman untuk Open Graph. Sitemap produksi memuat kedua URL.
- **18 screenshot JPEG** diambil dari lab V11 berbahasa Indonesia dan Inggris. Tiap bahasa punya lima gambar desktop untuk menjalankan contoh, multimeter, edit resistor, simpan, dan buka. Empat gambar HP 390 × 844 memperlihatkan multimeter, pemilihan terminal, kabel yang siap dihapus, dan rangkaian setelah disambung kembali. Seluruh gambar berjumlah sekitar 554 kB sebelum dipisahkan berdasarkan bahasa.
- Browser internal memverifikasi promo di beranda, CTA ke contoh Hukum Ohm, Bagikan dengan URL bahasa aktif, Escape untuk menutup dialog, pengalih bahasa, dan tata letak tanpa luapan horizontal pada desktop dan HP. Hasil lab mencapai **12 V** dan arus **12 → 6 mA** pada perubahan **1 → 2 kΩ**. Rangkaian rakitan kembali membaca **12 mA** setelah kabel dihapus dan dipasang lagi. Simpan dan buka diuji lewat penyimpanan lokal.
- **118 tes otomatis lulus**, termasuk dua kondisi penyalinan tautan, dua event sebelum navigasi, persetujuan sebelum dan sesudah diberikan, pencabutan, dan pencegahan pengiriman dari preview. Browser internal juga memverifikasi tag produksi termuat setelah izin dan absen setelah preferensi dipulihkan ke **Hanya yang esensial**.
- Pada **08.32–08.35 WIB**, [GA4 Realtime](https://analytics.google.com/analytics/web/?hl=id#/a404972286p566092390/realtime/overview) menampilkan satu kunjungan ke setiap panduan dan masing-masing **dua** event `tutorial_promo_click` dan `tutorial_lab_open`. Detail `tutorial_lab_open` menampilkan `tutorial_locale=en` dan `tutorial_locale=id` masing-masing satu kali.

## Pembaruan tangkapan ruang kerja

- Seluruh gambar diambil ulang dari [lab produksi dengan tata letak baru](https://github.com/andiwijaya/ecschema.com/commit/6f43d17d9558cfe380e4f7b625a69a088d331084). Tiap panduan memuat lima tangkapan desktop dan lima tangkapan HP 390 × 844.
- Tangkapan HP menambahkan panel Komponen saat terbuka dan memperlihatkan pilihan Kabel, terminal pertama, tombol hapus, dan hasil penyambungan ulang. Pengambilan gambar mengonfirmasi bacaan **12 V** dan perubahan arus **12 → 6 mA** pada contoh Hukum Ohm.
