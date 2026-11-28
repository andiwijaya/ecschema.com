# Checklist ECSchema V4 Semikonduktor

**Siap diimplementasikan · 28 November 2026 WIB**

[Baseline rilis V3](CHECKLIST_V3_TROUBLESHOOTING.md) · [Spesifikasi dan kompatibilitas DMM V2](PRD_V2_MULTIMETER.md)

V4 menambahkan dioda, LED, transistor NPN, dan transistor PNP ke lab DC. Pengguna bisa merakit keempat komponen, mengukurnya dengan multimeter, membuka contoh siap jalan, dan mendiagnosis satu misi LED dengan dua varian. Centang butir setelah kriteria penerimaannya terverifikasi dan isi bagian Bukti dengan hasil aktual.

## 0. Baseline dan batas rilis

- [ ] Verifikasi versi produksi V3 dan jalankan build serta tes otomatis sebelum perubahan. Catat commit, aset aktif, dan hasil baseline.
- [ ] Tetapkan model komponen DC pendidikan, parameter nominal, batas penggunaan, dan toleransi uji. Pakai parameter fixture di bawah untuk menguji perilaku yang sama secara numerik dan di browser.
- [ ] Selaraskan materi adaptor 12 V dengan roadmap. V4 menyediakan model dioda. Kapasitor dan transien dijadwalkan di V5, generator sinyal di V6, serta penyearah dan regulator di V9. Model transformator memerlukan penjadwalan tersendiri.

## 1. Komponen dan workbench

- [ ] Tambahkan **Dioda** dan **LED** dengan terminal anoda (A) dan katoda (K). Simbol, label, tooltip, dan pembaca layar menunjukkan orientasi setiap komponen.
- [ ] Tambahkan **NPN** dan **PNP** dengan terminal basis (B), kolektor (C), dan emitor (E). Pastikan arah panah emitor dan label terminal sesuai jenisnya pada semua rotasi yang didukung.
- [ ] Pastikan semua komponen dapat dipasang, digeser, diputar, dihubungkan, dipilih, dan dihapus di lab bebas. Putar atau geser tanpa mengubah identitas terminal maupun kabel yang menempel. Uji juga Undo dan Redo.
- [ ] Uji dua ketukan untuk menyambung kabel, pelepasan kabel, dan pemasangan probe pada terminal yang berdekatan di viewport HP. Uji pemilihan terminal dengan keyboard serta pengoperasian di Bahasa Indonesia dan Inggris.
- [ ] Tampilkan nilai dan status dari hasil simulasi di panel komponen. LED padam atau menyala berdasarkan arus maju aktual. Beri peringatan bila model mendeteksi kondisi di luar rentang yang didukung, termasuk rangkaian LED dengan penggerak ideal tanpa pembatas arus.

## 2. Solver DC dan fixture

- [ ] Modelkan dioda dan LED pada bias maju serta bias balik. Terapkan arus dan jatuh tegangan sesuai model DC yang dipakai pada berbagai susunan rangkaian.
- [ ] Modelkan NPN dan PNP pada kondisi cut-off, aktif, dan saturasi. Verifikasi polaritas, arus basis, emitor, dan kolektor, serta transisi dari beban mati ke beban menyala saat penggerak basis diubah.
- [ ] Hitung tegangan node, arus cabang, dan daya secara konsisten dari satu solusi DC. Periksa keseimbangan arus di node dan perubahan tanda ketika probe ditukar. Ukur dengan DMM pada rangkaian yang benar-benar dirakit.
- [ ] Uji rangkaian mengambang, kaki basis terbuka, korslet sumber, polaritas terbalik, dan kombinasi semikonduktor. Beri status yang bisa ditindaklanjuti saat solusi tidak dapat ditentukan atau solver gagal konvergen. Kosongkan hasil ukur dan status nyala yang sudah tidak berlaku.

Angka berikut adalah **parameter fixture simulasi**. Gunakan suplai ideal 12 V, resistor seri atau beban 1 kΩ, dan model uji dengan jatuh tegangan maju 0,7 V pada dioda dan 2,0 V pada LED, serta magnitudo tegangan saturasi kolektor–emitor 0,2 V. Untuk fixture ini, gunakan toleransi 0,05 V dan 0,2 mA ketika membandingkan target numerik. Catat parameter model dan toleransi akhir sebelum mengunci tes regresi.

| Contoh siap jalan | Skenario uji | Target fixture |
| --- | --- | --- |
| Bias dioda | Balik arah dioda dalam rangkaian seri. | Maju sekitar 0,7 V dan 11,3 mA. Balik menghasilkan arus mendekati 0 mA dalam model. |
| LED dengan resistor pembatas | Ubah resistor dari 1 kΩ ke 2 kΩ, lalu balik LED. | Arus maju sekitar 10 mA lalu 5 mA. Pada bias balik LED padam. |
| Sakelar NPN di sisi ground | Hubungkan beban ke suplai positif dan kolektor. Ubah penggerak basis melalui resistor. | Arus beban mendekati 0 mA saat cut-off dan sekitar 11,8 mA saat saturasi. |
| Sakelar PNP di sisi suplai | Hubungkan beban dari kolektor ke ground. Ubah penggerak basis melalui resistor. | Arus beban mendekati 0 mA saat basis setara dengan emitor dan sekitar 11,8 mA saat saturasi. |

## 3. Multimeter dan mode Uji Dioda

- [ ] Pertahankan keempat mode V2. Uji pengukuran tegangan dan arus DC di keempat contoh baru, termasuk pemasangan paralel untuk voltmeter dan seri untuk amperemeter.
- [ ] Tambahkan mode **Uji Dioda** dengan probe merah di V/Ω dan probe hitam di COM. Dokumentasikan arus uji dan batas tegangan internal DMM yang disimulasikan. Hitung hasil dari rangkaian dan stimulus DMM yang sama di lab bebas serta misi.
- [ ] Verifikasi dioda dan LED sehat yang terisolasi terbaca jatuh tegangan maju dalam volt dan `OL` saat probe dibalik. Uji komponen putus pada kedua arah dan jalur korslet yang terbaca mendekati 0 V. `OL` pada satu arah saja belum cukup untuk menyimpulkan komponen putus.
- [ ] Uji suplai masih terhubung, salah port, probe belum lengkap, dan jalur paralel. Tampilkan status yang sesuai dan beri arahan melepas suplai atau mengisolasi satu terminal bila diperlukan untuk menguji satu komponen. Pastikan mode Uji Dioda tidak mengaktifkan buzzer kontinuitas.

## 4. Contoh dan misi LED tidak menyala

- [ ] Sediakan keempat contoh pada tabel dengan rangkaian yang bisa langsung dijalankan, tujuan belajar, titik ukur, dan satu perubahan yang bisa dicoba. Uji tautan ke contoh dan tombol bagikan. Pertahankan tautan contoh serta artikel V1–V3.
- [ ] Tambahkan satu misi **LED tidak menyala** dengan dua varian, yaitu LED sehat yang terpasang terbalik dan LED putus yang terpasang dengan orientasi benar. Gunakan satu penyebab per sesi, simpan varian saat reload atau **Ulangi misi**, dan sediakan **Kasus baru** untuk mencoba varian lainnya.
- [ ] Rekam bukti polaritas saat suplai terhubung dengan mode tegangan DC. Sediakan tindakan memutus suplai dan mengisolasi satu terminal LED untuk Uji Dioda. LED terbalik tetap memberi pembacaan maju yang sah saat probe mengikuti A–K. LED putus memberi `OL` pada kedua arah.
- [ ] Validasi diagnosis dari gabungan bukti relevan. Periksa mode, titik, polaritas, kondisi suplai, dan isolasi. Tolak kesimpulan dari LED padam, satu `OL`, atau pembacaan pada komponen lain saja. Sediakan petunjuk bertahap dan umpan balik saat bukti kurang.
- [ ] Sediakan tindakan membalik pemasangan atau mengganti LED sesuai diagnosis. Setelah sambungan dan suplai dipulihkan, pastikan LED menyala dengan arus maju sekitar 10 mA dan tegangan sekitar 2,0 V. Uji bahwa tindakan keliru atau jalur pintas tidak menandai misi selesai.
- [ ] Tampilkan ringkasan diagnosis, bukti, dan nilai sebelum serta sesudah perbaikan. Verifikasi progres misi bertahan saat reload dan beralih bahasa, serta terpisah dari rangkaian yang disimpan di lab bebas.

## 5. Data, regresi, dan QA browser

- [ ] Versikan format rangkaian bila diperlukan. Uji buka dan simpan ulang rangkaian JSON V1/V2 serta penyimpanan lokal yang sudah ada. Pastikan ekspor dan impor V4 mempertahankan tipe, orientasi, sambungan ketiga kaki transistor, mode DMM, dan titik ukur. Gunakan fixture dan kotak teks untuk pengujian JSON.
- [ ] Jalankan tes otomatis untuk solver, pengukuran, model data, dan misi. Ulangi enam contoh lama, empat mode DMM V2, serta empat misi V3 termasuk kedua varian pembagi tegangan. Verifikasi hasil, progres, dan perilaku lamanya.
- [ ] Uji empat contoh baru dan kedua varian misi LED di browser internal pada desktop dan viewport HP. Mulai dari memilih komponen dan memasang probe hingga perbaikan. Cek kedua bahasa, keyboard, keterbacaan hasil di dekat skema, dan console. Gunakan pengujian yang berjalan tanpa dialog unggah atau unduh.
- [ ] Jalankan pemeriksaan sintaks dan build produksi. Periksa tautan kanonis, `hreflang`, sitemap, dan tautan bagikan untuk halaman yang ditambah. Verifikasi skrip Analytics produksi dan perilaku persetujuan yang sudah ada.

## 6. Preview dan rilis

- [ ] Terbitkan preview Cloudflare Pages dan cocokkan commit serta aset. Ulangi pengukuran DMM V4, kedua varian misi LED, dan alur pemasangan probe di viewport HP.
- [ ] Perbaiki temuan yang menghasilkan pembacaan keliru, menghambat interaksi, atau meloloskan diagnosis dan perbaikan yang salah. Uji ulang skenario terdampak sebelum promosi.
- [ ] Setelah implementasi dan deploy diotorisasi, promosikan commit yang lulus preview ke produksi melalui GitHub dan Cloudflare Pages. Verifikasi versi aktif, akses ID/EN, contoh siap jalan, dan penyelesaian misi LED di `ecschema.com`.
- [ ] Catat commit rilis, URL, keluaran tes, hasil ukur aktual, viewport, dan batas pengujian. Tandai status rilis setelah bukti produksi tersedia.

## Bukti

- 28 November 2026 WIB. Cakupan V4 dan target fixture dicatat untuk tahap implementasi.
