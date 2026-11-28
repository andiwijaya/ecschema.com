# Checklist ECSchema V3 Troubleshooting

**Rilis produksi terverifikasi · 28 November 2026 WIB**

[Baseline rilis V2](CHECKLIST_V2_MULTIMETER.md) · [Spesifikasi multimeter V2](PRD_V2_MULTIMETER.md)

V3 menambahkan misi diagnosis dan perbaikan pada rangkaian DC. Empat misi awal masing-masing memakai satu kerusakan tersembunyi per sesi. Pengguna memakai multimeter untuk mengumpulkan bukti, mengajukan diagnosis, mengganti komponen, dan menguji hasil perbaikan. Centang butir setelah hasilnya terverifikasi.

## 0. Baseline dan referensi numerik

- [x] Konfirmasi versi produksi V2 dan jalankan build serta tes otomatis sebelum mengubah aplikasi.
- [x] Siapkan fixture rangkaian sehat dan rusak untuk setiap skenario pada tabel. Tetapkan toleransi numerik yang konsisten dengan V2.
- [x] Tentukan titik ukur, opsi diagnosis, bukti yang dapat membedakan penyebab, dan syarat perbaikan untuk setiap misi.

## 1. Misi dan model kerusakan

- [x] Sediakan data misi berversi yang menyimpan rangkaian nominal, gejala, variasi fault, tindakan yang tersedia, dan kriteria verifikasi.
- [x] Jalankan misi pada salinan rangkaian. Pertahankan varian kerusakan ketika pengguna memilih **Ulangi misi**.
- [x] Terapkan resistor putus dengan membuka jalur listrik sambil mempertahankan terminal yang bisa diukur. Terapkan korslet resistor sebagai jalur ideal di antara kedua terminalnya.
- [x] Terapkan perubahan nilai resistor pada model efektif. Terapkan sakelar macet terbuka dengan menjaga kontak tetap terbuka ketika pengguna memerintahkannya tertutup.
- [x] Hitung semua pembacaan dari model efektif melalui solver dan DMM V2. Sediakan label dan nilai nominal pada skema selama diagnosis, lalu ungkapkan hasil diagnosis pada ulasan misi.
- [x] Pisahkan status misi dari file rangkaian biasa. Pastikan membuka, mengedit, atau menyimpan rangkaian di lab bebas tetap memakai model rangkaian yang sesuai.

## 2. Alur pengukuran dan bukti

- [x] Tambahkan katalog misi di lab dalam Bahasa Indonesia dan Inggris. Tampilkan laporan gangguan, ekspektasi saat sehat, serta akses ke skema dan multimeter.
- [x] Sediakan tindakan untuk memasang probe, membuka dan menyambung jalur untuk amperemeter, mengoperasikan sakelar, serta memutus dan menyambungkan kembali suplai.
- [x] Rekam bukti yang dipilih pengguna dengan mode, titik ukur, polaritas, hasil numerik atau status, dan kondisi rangkaian saat diukur. Simpan nilai numerik sebelum pembulatan tampilan.
- [x] Bedakan pembacaan sah, termasuk 0 V, 0 A dan `OL`, dari pemasangan keliru atau hasil tak dapat ditentukan. Uji bahwa mode resistansi dan kontinuitas meminta suplai dilepas sesuai aturan V2.
- [x] Buat petunjuk bertahap yang mengarahkan pengguna ke pengukuran pembeda. Tampilkan petunjuk pertama tanpa mengungkap komponen yang rusak.

## 3. Diagnosis, perbaikan, dan hasil

- [x] Minta pengguna memilih komponen, jenis kerusakan, dan bukti dari catatan pengukuran sebelum mengirim diagnosis.
- [x] Validasi relevansi bukti berdasarkan titik, mode, kondisi rangkaian, dan hasil. Terima jalur pembuktian alternatif yang sah. Uji bahwa angka yang cocok di titik yang keliru tidak meloloskan diagnosis.
- [x] Beri umpan balik yang menunjukkan bukti yang masih kurang atau pengukuran berikutnya saat diagnosis belum tepat.
- [x] Sediakan tindakan mengganti komponen dan terapkan perubahan pada model yang dihitung solver. Uji penggantian komponen yang benar dan yang keliru.
- [x] Sebelum menandai misi selesai, periksa bahwa kerusakan telah diperbaiki, sambungan pengujian kembali sesuai kondisi verifikasi, dan hasil pascaperbaikan memenuhi kriteria misi. Uji sambungan pintas yang sementara membuat gejala hilang.
- [x] Tampilkan ringkasan diagnosis, bukti yang digunakan, dan hasil sebelum serta sesudah perbaikan. Simpan progres per misi secara lokal dan uji buka ulang serta ulangi misi.

## 4. Empat misi awal

Tabel ini menjadi referensi untuk uji otomatis dan QA browser. Semua sumber pada contoh adalah baterai ideal 12 V.

| Misi | Gejala dan kerusakan tersembunyi | Bukti pembeda yang sah | Verifikasi setelah perbaikan |
| --- | --- | --- | --- |
| Resistor seri putus | R1 nominal 1 kΩ dan R2 2 kΩ tersusun seri. R1 putus sehingga arus total 0 mA. | Ukur 12 V di kedua terminal R1 pada rangkaian rusak, atau baca `OL` di R1 dengan baterai dilepas. | Arus 4 mA. Jatuh tegangan R1 4 V dan R2 8 V. |
| Sakelar macet terbuka | Dalam rangkaian sakelar dengan resistor 1 kΩ, arus tetap 0 mA ketika S1 diperintahkan tertutup. | Ukur 12 V di kedua terminal S1 saat diperintahkan tertutup, atau baca `OL` lewat mode kontinuitas setelah baterai dilepas. | S1 tertutup menghasilkan 12 mA. S1 terbuka menghasilkan 0 A. |
| Nilai resistor melenceng | R1 berlabel 1 kΩ, tetapi nilai efektif 2 kΩ. Arus total turun dari 12 mA menjadi 6 mA. | Ukur 2 kΩ langsung pada R1 setelah baterai dilepas, atau ukur 12 V pada R1 dan 6 mA secara seri untuk menyimpulkan 2 kΩ. | Pada 12 V, arus kembali ke 12 mA. Resistor pengganti terbaca 1 kΩ dengan suplai dilepas. |
| Pembagi tegangan dengan dua kemungkinan | R1 dan R2 masing-masing 1 kΩ saat sehat. R1 putus atau R2 korslet membuat titik tengah sama-sama 0 V. | Arus total membedakan R1 putus (0 mA) dari R2 korslet (12 mA). Dengan baterai dilepas, pengukuran pada R2 membedakan 1 kΩ dari 0 Ω. | Titik tengah 6 V dan arus total 6 mA setelah komponen yang rusak diganti pada masing-masing varian. |

- [x] Implementasikan dan verifikasi misi resistor seri putus dari laporan gangguan sampai hasil perbaikan.
- [x] Implementasikan dan verifikasi misi sakelar macet terbuka dengan pengujian posisi tertutup dan terbuka.
- [x] Implementasikan dan verifikasi misi resistor melenceng dengan bukti resistansi langsung dan bukti tegangan serta arus.
- [x] Implementasikan kedua varian pembagi tegangan. Uji bahwa pembacaan awal 0 V saja belum cukup, lalu verifikasi jalur diagnosis lewat arus maupun resistansi untuk masing-masing varian.

## 5. Pengujian dan regresi

- [x] Uji solver untuk rangkaian sehat, setiap kerusakan, dan rangkaian setelah diperbaiki. Periksa konsistensi tegangan, arus cabang, dan resistansi pada titik yang tepat.
- [x] Uji diagnosis salah, bukti kurang, mode atau port salah, baterai belum dilepas, ganti komponen keliru, dan pemulihan sesi setelah reload.
- [x] Jalankan keempat misi di browser internal pada desktop dan viewport HP. Uji pemasangan probe, catatan bukti, pengajuan diagnosis, dan perbaikan. Verifikasi Bahasa Indonesia, Inggris, dan navigasi keyboard.
- [x] Uji ulang empat mode DMM V2, enam contoh rangkaian, lab bebas, serta buka dan simpan JSON dari versi sebelumnya. Gunakan fixture atau input teks untuk QA JSON tanpa dialog file sistem operasi.
- [x] Jalankan tes otomatis, pemeriksaan sintaks, build, dan inspeksi console. Catat perangkat atau viewport, fixture, pembacaan aktual, dan keterbatasan pengujian.

## 6. Preview dan rilis

- [x] Jalankan build preview Cloudflare, ulangi misi pembagi tegangan untuk kedua varian, dan pastikan misi tersedia dari lab Indonesia serta Inggris.
- [x] Selesaikan temuan yang menghalangi diagnosis, memperlihatkan jawaban terlalu awal, atau meloloskan rangkaian yang belum diperbaiki.
- [x] Catat commit rilis dan verifikasi misi, pengukuran, dan perbaikan pada domain produksi melalui alur GitHub–Cloudflare Pages.

## Bukti

- 28 November 2026 WIB. Empat misi dan angka referensi disusun sebagai dasar implementasi dan QA V3.
- Baseline produksi V2: commit `18ab4210a9b3`, aset `3a7cd96a8fbc`, contoh Hukum Ohm terbaca 12 V di DMM. Build V2 menghasilkan 22 halaman dan 33 tes lulus.
- Build awal V3 menghasilkan 24 halaman dan 16 aset. Semua 43 tes otomatis lulus, termasuk 5 varian gangguan, kedua jalur bukti pembagi tegangan, dan pemisahan progres dari data lab bebas.
- Preview Cloudflare `9ea6693` memakai aset `83524c07543a`. Pemeriksaan sintaks, 43 tes otomatis, dan build 24 halaman lulus. Console aplikasi bersih selama pengujian browser internal.
- Empat misi selesai di desktop dan viewport HP 390 × 844 (lebar konten 375 CSS px). Resistor seri pulih ke 4 mA dengan jatuh tegangan 4 V dan 8 V. Sakelar pulih ke 12 mA ketika tertutup dan 0 A ketika terbuka. Resistor melenceng terbaca 2 kΩ sebelum dan 1 kΩ setelah diganti, dengan arus pulih dari 6 mA ke 12 mA.
- Pembagi tegangan pulih ke 6 V dan 6 mA pada kedua varian. Pengujian desktop dan HP mencakup pembeda arus 0 A atau 12 mA dan resistansi R2 1 kΩ atau 0 Ω. Nilai 0 V saja, pembacaan 12 V pada terminal baterai sebagai bukti resistor putus, serta verifikasi dengan suplai terputus atau jalur arus terbuka ditolak. Reload dan pergantian bahasa mempertahankan catatan serta tahap misi.
- Pada viewport HP, area sentuh terminal sakelar dan titik sambung yang berdekatan bertumpang tindih. Preview final memilih titik visual terdekat. Probe serta pemasangan ulang kabel dengan dua ketukan di lab bebas berhasil setelah perbaikan. Penempatan probe dengan Enter juga berhasil di desktop.
- Regresi lab bebas mencakup enam pembacaan arus R1 sesuai contoh (12, 4, 12, 6, 12, dan 8 mA), empat mode DMM (12 V, 12 mA/0 A, 500 Ω, dan 0 Ω/`OL`), peringatan port, pembacaan 12 V dari probe yang dipulihkan melalui JSON V1, mode dan posisi probe dari JSON V2, serta simpan lokal dan ekspor teks. QA HP memakai viewport browser internal. QA JSON memakai kotak teks dan fixture, tanpa dialog unggah atau unduh.
- Produksi Cloudflare Pages memakai [commit rilis `9ea6693`](https://github.com/andiwijaya/ecschema.com/commit/9ea66932050f9cd44682a903969bb9e1d7dcb0d4) dan aset `83524c07543a`. Empat misi, termasuk kedua varian pembagi tegangan, selesai melalui pengukuran, diagnosis, ganti komponen, dan verifikasi di `ecschema.com`. Bahasa Inggris mempertahankan hasil misi. URL canonical, tautan bahasa, dan pemuatan skrip Analytics juga terverifikasi pada rute produksi. Console aplikasi tidak mencatat error.
