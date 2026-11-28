# Checklist ECSchema V4 Semikonduktor

**Rilis produksi terverifikasi · 28 November 2026 WIB**

[Baseline rilis V3](CHECKLIST_V3_TROUBLESHOOTING.md) · [Spesifikasi dan kompatibilitas DMM V2](PRD_V2_MULTIMETER.md)

V4 menambahkan dioda, LED, transistor NPN, dan transistor PNP ke lab DC. Pengguna bisa merakit keempat komponen, mengukurnya dengan multimeter, membuka contoh siap jalan, dan mendiagnosis satu misi LED dengan dua varian. Centang butir setelah kriteria penerimaannya terverifikasi dan isi bagian Bukti dengan hasil aktual.

## 0. Baseline dan batas rilis

- [x] Verifikasi versi produksi V3 dan jalankan build serta tes otomatis sebelum perubahan. Catat commit, aset aktif, dan hasil baseline.
- [x] Tetapkan model komponen DC pendidikan, parameter nominal, batas penggunaan, dan toleransi uji. Pakai parameter fixture di bawah untuk menguji perilaku yang sama secara numerik dan di browser.
- [x] Selaraskan materi adaptor 12 V dengan roadmap. V4 menyediakan model dioda. Kapasitor dan transien dijadwalkan di V5, generator sinyal di V6, serta penyearah dan regulator di V9. Model transformator memerlukan penjadwalan tersendiri.

## 1. Komponen dan workbench

- [x] Tambahkan **Dioda** dan **LED** dengan terminal anoda (A) dan katoda (K). Simbol, label, tooltip, dan pembaca layar menunjukkan orientasi setiap komponen.
- [x] Tambahkan **NPN** dan **PNP** dengan terminal basis (B), kolektor (C), dan emitor (E). Pastikan arah panah emitor dan label terminal sesuai jenisnya pada semua rotasi yang didukung.
- [x] Pastikan semua komponen dapat dipasang, digeser, diputar, dihubungkan, dipilih, dan dihapus di lab bebas. Putar atau geser tanpa mengubah identitas terminal maupun kabel yang menempel. Uji juga Undo dan Redo.
- [x] Uji dua ketukan untuk menyambung kabel, pelepasan kabel, dan pemasangan probe pada terminal yang berdekatan di viewport HP. Uji pemilihan terminal dengan keyboard serta pengoperasian di Bahasa Indonesia dan Inggris.
- [x] Tampilkan nilai dan status dari hasil simulasi di panel komponen. LED padam atau menyala berdasarkan arus maju aktual. Beri peringatan bila model mendeteksi kondisi di luar rentang yang didukung, termasuk rangkaian LED dengan penggerak ideal tanpa pembatas arus.

## 2. Solver DC dan fixture

- [x] Modelkan dioda dan LED pada bias maju serta bias balik. Terapkan arus dan jatuh tegangan sesuai model DC yang dipakai pada berbagai susunan rangkaian.
- [x] Modelkan NPN dan PNP pada kondisi cut-off, aktif, dan saturasi. Verifikasi polaritas, arus basis, emitor, dan kolektor, serta transisi dari beban mati ke beban menyala saat penggerak basis diubah.
- [x] Hitung tegangan node, arus cabang, dan daya secara konsisten dari satu solusi DC. Periksa keseimbangan arus di node dan perubahan tanda ketika probe ditukar. Ukur dengan DMM pada rangkaian yang benar-benar dirakit.
- [x] Uji rangkaian mengambang, kaki basis terbuka, korslet sumber, polaritas terbalik, dan kombinasi semikonduktor. Beri status yang bisa ditindaklanjuti saat solusi tidak dapat ditentukan atau solver gagal konvergen. Kosongkan hasil ukur dan status nyala yang sudah tidak berlaku.

Angka berikut adalah **parameter fixture simulasi**. Gunakan suplai ideal 12 V, resistor seri atau beban 1 kΩ, dan model uji dengan jatuh tegangan maju 0,7 V pada dioda dan 2,0 V pada LED, serta magnitudo tegangan saturasi kolektor–emitor 0,2 V. Untuk fixture ini, gunakan toleransi 0,05 V dan 0,2 mA ketika membandingkan target numerik. Catat parameter model dan toleransi akhir sebelum mengunci tes regresi.

| Contoh siap jalan | Skenario uji | Target fixture |
| --- | --- | --- |
| Bias dioda | Balik arah dioda dalam rangkaian seri. | Maju sekitar 0,7 V dan 11,3 mA. Balik menghasilkan arus mendekati 0 mA dalam model. |
| LED dengan resistor pembatas | Ubah resistor dari 1 kΩ ke 2 kΩ, lalu balik LED. | Arus maju sekitar 10 mA lalu 5 mA. Pada bias balik LED padam. |
| Sakelar NPN di sisi ground | Hubungkan beban ke suplai positif dan kolektor. Ubah penggerak basis melalui resistor. | Arus beban mendekati 0 mA saat cut-off dan sekitar 11,8 mA saat saturasi. |
| Sakelar PNP di sisi suplai | Hubungkan beban dari kolektor ke ground. Ubah penggerak basis melalui resistor. | Arus beban mendekati 0 mA saat basis setara dengan emitor dan sekitar 11,8 mA saat saturasi. |

## 3. Multimeter dan mode Uji Dioda

- [x] Pertahankan keempat mode V2. Uji pengukuran tegangan dan arus DC di keempat contoh baru, termasuk pemasangan paralel untuk voltmeter dan seri untuk amperemeter.
- [x] Tambahkan mode **Uji Dioda** dengan probe merah di V/Ω dan probe hitam di COM. Dokumentasikan arus uji dan batas tegangan internal DMM yang disimulasikan. Hitung hasil dari rangkaian dan stimulus DMM yang sama di lab bebas serta misi.
- [x] Verifikasi dioda dan LED sehat yang terisolasi terbaca jatuh tegangan maju dalam volt dan `OL` saat probe dibalik. Uji komponen putus pada kedua arah dan jalur korslet yang terbaca mendekati 0 V. `OL` pada satu arah saja belum cukup untuk menyimpulkan komponen putus.
- [x] Uji suplai masih terhubung, salah port, probe belum lengkap, dan jalur paralel. Tampilkan status yang sesuai dan beri arahan melepas suplai atau mengisolasi satu terminal bila diperlukan untuk menguji satu komponen. Pastikan mode Uji Dioda tidak mengaktifkan buzzer kontinuitas.

## 4. Contoh dan misi LED tidak menyala

- [x] Sediakan keempat contoh pada tabel dengan rangkaian yang bisa langsung dijalankan, tujuan belajar, titik ukur, dan satu perubahan yang bisa dicoba. Uji tautan ke contoh dan tombol bagikan. Pertahankan tautan contoh serta artikel V1–V3.
- [x] Tambahkan satu misi **LED tidak menyala** dengan dua varian, yaitu LED sehat yang terpasang terbalik dan LED putus yang terpasang dengan orientasi benar. Gunakan satu penyebab per sesi, simpan varian saat reload atau **Ulangi misi**, dan sediakan **Kasus baru** untuk mencoba varian lainnya.
- [x] Rekam bukti polaritas saat suplai terhubung dengan mode tegangan DC. Sediakan tindakan memutus suplai dan mengisolasi satu terminal LED untuk Uji Dioda. LED terbalik tetap memberi pembacaan maju yang sah saat probe mengikuti A–K. LED putus memberi `OL` pada kedua arah.
- [x] Validasi diagnosis dari gabungan bukti relevan. Periksa mode, titik, polaritas, kondisi suplai, dan isolasi. Tolak kesimpulan dari LED padam, satu `OL`, atau pembacaan pada komponen lain saja. Sediakan petunjuk bertahap dan umpan balik saat bukti kurang.
- [x] Sediakan tindakan membalik pemasangan atau mengganti LED sesuai diagnosis. Setelah sambungan dan suplai dipulihkan, pastikan LED menyala dengan arus maju sekitar 10 mA dan tegangan sekitar 2,0 V. Uji bahwa tindakan keliru atau jalur pintas tidak menandai misi selesai.
- [x] Tampilkan ringkasan diagnosis, bukti, dan nilai sebelum serta sesudah perbaikan. Verifikasi progres misi bertahan saat reload dan beralih bahasa, serta terpisah dari rangkaian yang disimpan di lab bebas.

## 5. Data, regresi, dan QA browser

- [x] Versikan format rangkaian bila diperlukan. Uji buka dan simpan ulang rangkaian JSON V1/V2 serta penyimpanan lokal yang sudah ada. Pastikan ekspor dan impor V4 mempertahankan tipe, orientasi, sambungan ketiga kaki transistor, mode DMM, dan titik ukur. Gunakan fixture dan kotak teks untuk pengujian JSON.
- [x] Jalankan tes otomatis untuk solver, pengukuran, model data, dan misi. Ulangi enam contoh lama, empat mode DMM V2, serta empat misi V3 termasuk kedua varian pembagi tegangan. Verifikasi hasil, progres, dan perilaku lamanya.
- [x] Uji empat contoh baru dan kedua varian misi LED di browser internal pada desktop dan viewport HP. Mulai dari memilih komponen dan memasang probe hingga perbaikan. Cek kedua bahasa, keyboard, keterbacaan hasil di dekat skema, dan console. Gunakan pengujian yang berjalan tanpa dialog unggah atau unduh.
- [x] Jalankan pemeriksaan sintaks dan build produksi. Periksa tautan kanonis, `hreflang`, sitemap, dan tautan bagikan untuk halaman yang ditambah. Verifikasi skrip Analytics produksi dan perilaku persetujuan yang sudah ada.

## 6. Preview dan rilis

- [x] Terbitkan preview Cloudflare Pages dan cocokkan commit serta aset. Ulangi pengukuran DMM V4, kedua varian misi LED, dan alur pemasangan probe di viewport HP.
- [x] Perbaiki temuan yang menghasilkan pembacaan keliru, menghambat interaksi, atau meloloskan diagnosis dan perbaikan yang salah. Uji ulang skenario terdampak sebelum promosi.
- [x] Setelah implementasi dan deploy diotorisasi, promosikan commit yang lulus preview ke produksi melalui GitHub dan Cloudflare Pages. Verifikasi versi aktif, akses ID/EN, contoh siap jalan, dan penyelesaian misi LED di `ecschema.com`.
- [x] Catat commit rilis, URL, keluaran tes, hasil ukur aktual, viewport, dan batas pengujian. Tandai status rilis setelah bukti produksi tersedia.

## Bukti

- 28 November 2026 WIB. Cakupan V4 dan target fixture dicatat untuk tahap implementasi.
- Baseline produksi V3 terverifikasi pada commit `a93a49b` dan aset `83524c07543a`. Browser menampilkan empat kartu misi. Build menghasilkan 24 halaman, 16 aset, dan 43 tes lulus.
- Build V4 menghasilkan 32 halaman, 28 entri sitemap, dan 17 aset dengan sidik `0ebe12f30c09`. Semua 54 tes otomatis lulus. Tes mencakup KCL, keseimbangan daya, kedua polaritas BJT, perubahan cut-off/aktif/saturasi, peringatan arus berlebih, dan rangkaian gabungan transistor–LED.
- Pada preview desktop dan viewport HP 390 × 844 dengan lebar konten 375 CSS px, DMM membaca dioda `700,56 mV` dan `11,299 mA`, LED `2,0005 V` dan `9,9995 mA`, NPN `+205,97 mV` dan `11,794 mA` pada beban, serta PNP `−205,97 mV` dan `11,794 mA` pada beban. LED turun ke `4,9999 mA` saat R1 menjadi 2 kΩ. Kedua transistor menampilkan cut-off ketika S1 dibuka.
- Mode Uji Dioda membaca dioda terisolasi sekitar `0,7 V` maju dan `OL` balik. Preview [commit kandidat `1c822ed`](https://github.com/andiwijaya/ecschema.com/commit/1c822ed542398cf4acdb5d04e477806881cc8e6e) memverifikasi kedua varian misi LED. LED terbalik terbaca `−12 V` saat diberi daya dan `2 V`/`OL` saat diisolasi. LED putus terbaca `+12 V` lalu `OL` pada kedua arah. Masing-masing kembali menyala pada `2,0005 V` dan `9,9995 mA`. Sistem menolak bukti kurang, Uji Dioda dengan suplai terhubung, tindakan perbaikan salah, dan verifikasi sebelum sambungan dipulihkan.
- Uji interaksi mencakup empat tombol komponen, penggeseran dan penghapusan, rotasi serta Undo/Redo, pelepasan dan pemasangan ulang kabel lewat dua ketukan, probe keyboard, kedua bahasa, reload progres, serta tautan bagikan contoh dan artikel. Console aplikasi bersih. Pengujian HP memakai viewport browser internal dan pengujian JSON memakai kotak teks tanpa dialog unggah atau unduh.
- Regresi browser mencakup enam contoh lama, keempat mode V2, empat misi V3 termasuk kedua varian pembagi tegangan, dan impor JSON versi 1 dan 2. Impor dan ekspor JSON versi 3 mempertahankan tiga terminal PNP, rotasi, posisi probe dan mode Uji Dioda. Tes tambahan memverifikasi pembacaan V3 yang sama tetap satu entri setelah reload.
- Cloudflare Pages menerbitkan [commit rilis `1c822ed`](https://github.com/andiwijaya/ecschema.com/commit/1c822ed542398cf4acdb5d04e477806881cc8e6e) dengan aset `0ebe12f30c09`. Keempat contoh langsung berjalan di [lab Indonesia](https://ecschema.com/id/lab/). Uji Dioda dan kedua perbaikan berhasil di [misi produksi](https://ecschema.com/id/lab/troubleshooting/?mission=led). Progres dan hasil tetap tersedia setelah berganti ke Bahasa Inggris. Console aplikasi bersih.
- Artikel LED produksi memuat URL kanonis, deskripsi dan tautan bahasa yang benar. Tombol Bagikan menampilkan URL produksi. Skrip Analytics dan menu persetujuan terverifikasi tanpa mengubah preferensi browser pengujian.
