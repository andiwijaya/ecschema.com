# PRD ECSchema V2 Multimeter Digital

**Spesifikasi disetujui · 28 November 2026 WIB**

[Checklist implementasi V2](CHECKLIST_V2_MULTIMETER.md) · [Baseline rilis V1](CHECKLIST.md)

## 1. Tujuan

Pengguna dapat melakukan empat jenis pengukuran dengan satu multimeter digital (DMM) di workbench ECSchema. Mereka memilih mode dan port, memasang kedua probe, lalu melihat pembacaan yang dihitung dari rangkaian. Latihan dimulai dari contoh Hukum Ohm yang sudah dikenal pengguna V1.

V2 mendukung mode **tegangan DC, arus DC, resistansi, dan kontinuitas** pada `/id/lab/` dan `/en/lab/`. Antarmuka, bantuan pemasangan, status, dan latihan tersedia dalam Bahasa Indonesia dan Inggris.

## 2. Komponen saat ini dan prasyarat adaptor 12 V

| Jenis | Status di ECSchema |
| --- | --- |
| Baterai ideal 12 V DC | Sudah ada di V1. Satu rangkaian boleh memuat beberapa baterai. |
| Resistor | Sudah ada di V1. Nilai setiap resistor dapat diatur dari 1 Ω sampai 10 MΩ. |
| Sakelar, ground, kabel, dan titik sambung | Sudah ada di V1. Sakelar punya posisi terbuka dan tertutup. |
| Probe tegangan dasar dan pembacaan arus cabang | Sudah ada di V1. V2 menambahkan proses pengukuran melalui panel DMM dan pemasangan probe. |
| Dioda, LED, transistor NPN dan PNP | Dijadwalkan di V4. |
| Kapasitor | Dijadwalkan di V5 bersama simulasi transien. |
| Sumber AC dan transformator | Belum tersedia. Roadmap menyebut generator sinyal di V6 dan induktor di V7. Transformator masih perlu dijadwalkan secara eksplisit. |
| Penyearah dan regulator tegangan | Dijadwalkan sebagai topik di V9. |

Untuk contoh **adaptor linear dari AC ke 12 V DC teratur**, alurnya adalah **sumber AC → transformator → jembatan empat dioda → kapasitor filter → regulator 12 V → beban**. Dioda menyearahkan AC, kapasitor mengurangi riak, dan regulator menjaga keluaran mendekati 12 V dalam kondisi kerjanya. Transistor diskret bersifat opsional bila fungsi pengaturan sudah dilakukan IC regulator. Sebelum model transformator tersedia, latihan penyearah bisa dimulai dari sumber AC tegangan rendah yang mewakili sisi sekundernya begitu ECSchema mendukung sumber AC dan dioda.

Prioritas V2 adalah pengukuran pada rangkaian DC yang sudah didukung. Misi dengan gangguan tersembunyi dijadwalkan di V3. Pengukuran AC, uji dioda, pengukuran kapasitansi, dan simulasi komponen adaptor mengikuti tahapan roadmap masing-masing.

## 3. Panel multimeter

- Sediakan satu DMM per rangkaian yang dapat dibuka dari workbench. Panel memuat pemilih empat mode, port **COM**, **V/Ω**, dan **A/mA**, layar pembacaan, serta tindakan melepas tiap probe.
- Probe hitam terhubung ke COM. Pengguna memilih port untuk probe merah. Mode bawaan adalah tegangan DC dengan port V/Ω. Kedua ujung probe pada skema mulai kosong.
- Untuk memasang probe, pilih probe merah atau hitam, lalu ketuk terminal atau titik sambung yang sah. Tampilkan penanda di skema, nama titik, dan probe yang sedang aktif. Perpotongan kabel tanpa titik sambung tidak menjadi target.
- Pilih satuan tampilan secara otomatis dari nilai yang dihitung. Tampilkan polaritas untuk pembacaan tegangan dan arus. Tampilkan angka nol hanya untuk hasil nol yang sah.
- Tampilkan alasan ketika pembacaan belum tersedia, termasuk probe belum lengkap, port keliru, simulasi berhenti, atau nilai tak dapat ditentukan. Perubahan pilihan mode, port, probe, komponen, dan sambungan memicu pembacaan baru saat simulasi berjalan.
- Menutup panel tetap menampilkan penanda bila DMM terpasang. Pengguna dapat membuka kembali panel atau melepas probe. Menekan **Hentikan** atau **Reset pembacaan** mengosongkan hasil dan menghentikan buzzer, dengan pemasangan tetap terlihat.
- Pada HP, indikator probe aktif dan status pemasangan tampil di dekat skema. Pengguna bisa menyelesaikan pengukuran dengan ketukan, tanpa perlu menyeret probe. Tombol, fokus keyboard, dan indikator pembacaan bisa dipahami tanpa mengandalkan warna.

## 4. Aturan tiap mode

| Mode | Port merah | Perilaku pengukuran |
| --- | --- | --- |
| Tegangan DC | V/Ω | Ukur `V(merah) − V(hitam)`. DMM ideal memiliki impedansi masukan tak hingga dalam model V2, sehingga pemasangan probe tidak mengambil arus. Pengukuran di pulau mengambang tetap bisa tampil jika beda tegangan di dalam pulau dapat ditentukan. |
| Arus DC | A/mA | DMM ideal menjadi cabang dengan jatuh tegangan 0 V. Hitung arus cabang alat ukur. Tanda positif berarti arus mengalir masuk lewat probe merah dan keluar lewat COM. |
| Resistansi | V/Ω | Hitung resistansi ekuivalen jaringan pasif yang terlihat dari kedua probe. Kabel dan sakelar tertutup ideal bisa menghasilkan `0 Ω`. Jika kedua titik punya ujung probe yang sah tetapi tidak memiliki jalur, tampilkan `OL` dan keterangan jalur terbuka. |
| Kontinuitas | V/Ω | Gunakan perhitungan resistansi yang sama. Default rancangan adalah `≤ 50 Ω` untuk status **Tersambung**, termasuk tepat 50 Ω. Jalur dengan hasil di atas ambang atau `OL` tidak membunyikan buzzer. |

### Arus DC dan sambungan keliru

Pengguna membuka satu jalur dengan menghapus kabel, lalu menempatkan kedua probe pada sisi yang terputus. Cabang DMM hanya aktif dengan mode arus, port yang cocok, dan dua titik sambung yang sah. Saat pindah mode atau salah satu probe dilepas, cabang alat ukur lepas dari topologi. Untuk memberi kesempatan memperbaiki sambungan, pesan port yang salah menyebut port yang benar.

Jika cabang DMM menjembatani sumber tegangan ideal dan menghasilkan korslet atau konflik, tampilkan peringatan dan kosongkan pembacaan numerik arus. Jika arus melalui DMM tidak unik karena ada jalur ideal paralel, tampilkan **Tak dapat ditentukan**. Nilai 0 A tetap sah saat cabang alat ukur terpasang dengan benar tetapi tidak ada arus yang melaluinya.

### Resistansi dan kontinuitas

Pisahkan jaringan uji dari suplai. Sebagai aturan konservatif V2, pengukuran diblokir bila ada terminal baterai yang dapat dicapai dari salah satu titik uji melalui kabel, ground bersama, sakelar tertutup, atau resistor. Baterai di jaringan benar-benar terpisah boleh tetap ada di kanvas. Jika pengguna ingin mengukur satu resistor di dalam rangkaian, bantuan menyarankan melepas salah satu terminal resistor dari jalur lain untuk menghindari pengaruh cabang paralel.

Pembacaan resistansi merupakan hasil perhitungan jaringan dengan eksitasi uji matematis, misalnya injeksi arus 1 A pada model sementara. Arus uji ini tidak tampil sebagai arus rangkaian pada workbench. Ω dan kontinuitas tidak memerlukan simbol ground jika resistansi di antara probe dapat ditentukan. Panel menampilkan status kontinuitas secara visual. Buzzer baru berbunyi setelah pengguna mengaktifkan suara dengan tindakan eksplisit. Bunyi berhenti saat kontinuitas tidak lagi terdeteksi, mode berubah, simulasi berhenti, atau pengguna mematikan suara.

## 5. Model, solver, dan penyimpanan

| Bagian V1 | Integrasi V2 |
| --- | --- |
| `lab-assets/model.mjs` | Tambahkan konfigurasi opsional DMM pada skema versi 2. Simpan mode, port merah, dan titik kedua probe sebagai referensi terminal atau junction. Validasi rujukan ketika mengimpor dan lepaskan probe yang kehilangan titik saat komponen atau junction dihapus. |
| `lab-assets/solver.mjs` | Gunakan topologi dan Modified Nodal Analysis (MNA) yang sudah ada. Sediakan pengukuran beda potensial antartitik. Lacak arus cabang DMM hanya bila dapat ditentukan. Hitung resistansi ekuivalen pada model sementara yang bebas sumber. |
| `lab-assets/lab.mjs` dan `lab-assets/schematic.mjs` | Integrasikan panel, rujukan probe di kanvas, perubahan topologi, pembaruan saat simulasi berjalan, serta undo dan redo. Tampilan menerima hasil numerik atau status terstruktur dari solver. |
| `lab-assets/strings.mjs` dan `tools/build.mjs` | Sediakan tampilan dan pesan bilingual pada build situs statis. |

V2 membuka simpanan lokal dan JSON V1, termasuk probe dasar. Rangkaian V1 dibaca dengan konfigurasi DMM kosong. Penyimpanan V2 menyertakan konfigurasi DMM jika ada. Rancang migrasi agar rangkaian V1 tetap dapat dipulihkan jika penyimpanan gagal. Pembacaan, status simulasi, dan bunyi buzzer bersifat sementara. Penyimpanan, pemodelan topologi, dan perhitungan tetap berjalan lokal di browser.

## 6. Latihan dan kriteria penerimaan

Siapkan latihan singkat bilingual yang dapat dijalankan dari contoh yang relevan. Pengguna memasang probe untuk menjalankan langkah latihan. Gunakan tabel ini sebagai referensi independen untuk pengujian solver dan UI.

| Mode | Rangkaian atau tindakan | Hasil yang diterima |
| --- | --- | --- |
| V DC | Ukur baterai 12 V, lalu tukar posisi probe | `12 V`, lalu `−12 V`. |
| V DC | Ukur titik tengah pembagi 1 kΩ + 1 kΩ terhadap ground | `6 V`. Beda potensial 6 V yang terdefinisi juga terbaca antara dua titik di pulau yang sama tanpa ground. |
| A DC | Putus jalur pada contoh 12 V dengan resistor 1 kΩ, masukkan DMM secara seri, lalu tukar probe | `12 mA`, lalu `−12 mA`. Sakelar yang dibuka pada jalur tersebut menghasilkan `0 A`. |
| A DC | Jembatani terminal baterai atau letakkan DMM di antara simpul dengan jalur kabel ideal alternatif | Peringatan korslet untuk kasus pertama. Status arus tak dapat ditentukan untuk kasus kedua jika DMM memiliki jalur ideal paralel. |
| Ω | Ukur 470 Ω + 530 Ω seri, lalu dua resistor 1 kΩ paralel pada rangkaian tanpa baterai terhubung | `1 kΩ` dan `500 Ω`. |
| Ω | Ukur kabel utuh, jalur terbuka, atau jaringan yang masih terhubung ke baterai | `0 Ω`, `OL`, atau peringatan putus suplai, sesuai kondisi. |
| Kontinuitas | Ukur 49 Ω, 50 Ω, 51 Ω, dan sakelar terbuka pada jaringan bebas sumber | Tersambung untuk 49 Ω dan 50 Ω. Tidak tersambung untuk 51 Ω dan sakelar terbuka. Bunyi mengikuti pengaturan pengguna. |

Bandingkan hasil numerik dengan toleransi relatif `1e-6` atau toleransi absolut `1e-9` dalam satuan SI, dengan batas yang lebih longgar untuk setiap pemeriksaan. Keputusan kontinuitas memakai resistansi sebelum pembulatan tampilan dan toleransi absolut `1e-9 Ω` di sekitar 50 Ω untuk galat komputasi. Verifikasi juga beberapa baterai, referensi probe yang terhapus, perpindahan mode saat sedang berjalan, dan pembacaan indeterminate saat konfigurasi sumber ideal ambigu.

## 7. Definition of Done

- Keempat mode bekerja dari pemasangan alat ukur sampai pembacaan dan pemulihan dari kesalahan. Semua kasus penerimaan lulus di suite otomatis dan kasus utama di browser internal.
- Alur desktop dan viewport HP mencakup membuka DMM, memilih port dan mode, memasang kedua probe, membaca hasil, serta memperbaiki sambungan. Bukti QA menyebut ukuran viewport dan mencatat apakah perangkat fisik dipakai.
- Uji regresi mencakup enam contoh V1, bahasa, alur pasang dan lepas kabel, simpan lokal, impor dan ekspor JSON, serta tautan berbagi. Uji putaran JSON via fixture atau teks untuk menghindari dialog yang meminta persetujuan.
- Target kalkulasi desktop tetap di bawah 100 ms untuk rangkaian tipikal berisi sedikitnya 50 komponen, termasuk pengukuran DMM. Catat hasil pengukuran dan konfigurasi rangkaian uji.
- Checklist memuat bukti verifikasi. Setelah implementasi V2 disetujui, rilis melalui preview, verifikasi browser internal, dan alur GitHub–Cloudflare Pages yang telah digunakan untuk V1.
