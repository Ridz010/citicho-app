# Aturan beban dan penjadwalan

## Aturan yang sudah disepakati

Gunakan unit durasi yang sama pada pembilang dan penyebut. Status memakai nilai sebelum pembulatan. Dengan durasi dalam menit, batas Lega dapat diuji dengan `100 × beban ≤ 70 × kapasitas`. Beban sampai kapasitas berstatus Padat jika melebihi batas Lega. Selebihnya Overload. Kapasitas wajib positif. Kapasitas yang belum diisi memerlukan input pengguna dan tidak menghasilkan persentase.

Persentase kolektif adalah 100 kali jumlah beban dibagi jumlah kapasitas dari himpunan kontributor yang sama. Contoh lima kontributor dengan beban 120, 180, 240, 60, 120 menit dan kapasitas 120, 240, 300, 120, 180 menit menghasilkan 720/960 atau 75% (Padat).

Server memeriksa minimal lima kontributor berbeda per ruang dan minggu. Hasil yang disembunyikan hanya memuat identitas minggu, status ketersediaan, dan pesan “Data belum cukup (minimal 5 kontributor)”. Aturan berlaku pada heatmap, tooltip, laporan, usulan, serta setiap minggu sebelum dan sesudah simulasi. Peringkat dan rekomendasi laporan hanya memakai minggu yang lolos ambang. Selisih simulasi hanya tersedia jika kedua skenario lolos.

## Pilihan algoritma untuk dibahas

| Pertanyaan | Usulan untuk review |
| --- | --- |
| Bagaimana membagi estimasi sebelum tenggat? | Bagi menit tersisa ke hari kerja yang tersedia hingga tanggal tenggat. Pastikan jumlah menit terjadwal ditambah sisa sama dengan estimasi. |
| Bagaimana menangani tenggat bertabrakan? | Isi kapasitas hari berdasarkan tenggat terdekat dahulu. Gunakan ID sebagai pemutus seri agar penghitungan ulang konsisten. |
| Bagaimana menentukan kapasitas harian? | Mulai dengan pembagian merata atas hari tersedia. Konfirmasi hari kerja, awal minggu, zona waktu, dan apakah tanggal tenggat masih dapat digunakan. |
| Apa yang terjadi saat kapasitas kurang atau tenggat lewat? | Tunjukkan pekerjaan tersisa secara eksplisit. Tentukan minggu atribusi sisa agar pembatasan jam terjadwal tetap memungkinkan deteksi Overload. |
| Kapan jadwal dihitung ulang? | Setelah tenggat, estimasi, atau kapasitas berubah, hitung ulang pekerjaan terdampak bersama tenggat yang bersaing untuk hari yang sama. Konfirmasi perlakuan terhadap pekerjaan yang sudah selesai. |
| Siapa yang memenuhi syarat agregasi? | Usulan awal adalah anggota aktif dengan kapasitas positif dan kontribusi valid dalam minggu tersebut. Konfirmasi apakah nol beban yang dilaporkan eksplisit ikut dihitung, serta porsi kapasitas untuk anggota beberapa ruang. |

Satu tenggat pribadi yang valid dengan kapasitas tersedia sudah cukup untuk memperoleh jadwal. Jumlah anggota ruang tidak menjadi prasyarat.

## Algoritma yang diimplementasikan

`buildSchedule()` di [`features/planner/domain/schedule.ts`](../features/planner/domain/schedule.ts) menerapkan usulan di atas dengan keputusan berikut. Fungsinya murni dan diuji di `schedule.test.ts`.

| Pertanyaan | Keputusan |
| --- | --- |
| Satuan | Slot 30 menit. Estimasi dan kapasitas dibulatkan ke slot. |
| Kapasitas harian | Kapasitas minggu (kapasitas khusus bila ada, selain itu bawaan profil) dibagi rata ke hari kerja minggu itu. Sisa slot diberikan ke hari paling awal. Contoh: 16 jam untuk Senin sampai Sabtu menjadi 3, 3, 2,5, 2,5, 2,5, 2,5 jam. |
| Hari yang dipakai | Dari hari ini sampai sehari sebelum tenggat. Tanggal tenggat dianggap hari pengumpulan, sama seperti penjadwal di hero landing. |
| Urutan | Tenggat terdekat dahulu. Bila tenggatnya sama, tugas yang lebih sulit dahulu, lalu ID. Aturan ini diminta Product Owner: urutkan berdasarkan tenggat dan kesulitan, lalu isi slot jam luang. |
| Penyebaran | Round-robin satu slot per hari di jendela tenggat, sehingga satu tugas tidak menumpuk di satu hari. Hari awal mendapat slot lebih dulu bila tidak habis dibagi. |
| Pekerjaan selesai | Menit di `completed_minutes` dikurangkan dari estimasi. Tugas dengan sisa nol, atau yang dipindah ke kolom Selesai, tidak dijadwalkan. |
| Batas jam luang | Tidak ada hari yang menerima lebih dari jam luangnya. Kesulitan tidak mengubah menit yang dijadwalkan, hanya skor beban. |
| Sisa yang tidak muat | Dilaporkan dengan alasan `overdue` (tenggat hari ini atau lewat), `capacity_missing` (kapasitas minggu itu kosong), atau `not_enough_time`. Menit terjadwal ditambah sisa selalu sama dengan sisa estimasi. |
| Atribusi minggu | Sisa `overdue` masuk minggu berjalan; sisa lain masuk minggu dari hari kerja terakhir sebelum tenggat. Beban minggu = terjadwal + sisa yang diatribusikan, lalu status memakai aturan Lega/Padat/Overload di atas. |
| Kapan dihitung ulang | Setiap kali halaman aplikasi dirender. Setiap aksi yang mengubah tenggat, progres, atau kapasitas memanggil `revalidatePath`. |
| Zona waktu | "Hari ini" dihitung di zona waktu profil (bawaan `Asia/Jakarta`). |

## Kesulitan, prioritas, dan skor beban

Aturan di [`features/planner/domain/tasks.ts`](../features/planner/domain/tasks.ts), diuji di `tasks.test.ts` dan `schedule.test.ts`.

**Kesulitan** bernilai 1 (sangat ringan) sampai 5 (sangat sulit), bawaan 3. Pengguna memilihnya di formulir; asisten bisa mengusulkannya dari kalimat, tetapi pengguna tetap yang menyimpan.

**Prioritas** dihitung dengan aturan yang bisa diperiksa sendiri, dan alasannya selalu ditampilkan di kartu:

| Prioritas | Syarat |
| --- | --- |
| Tinggi | Tenggat sudah lewat, tenggat dalam 3 hari, atau sulit (4 sampai 5) dan tenggat dalam 7 hari. |
| Sedang | Tenggat dalam 7 hari, atau sulit. |
| Rendah | Selain itu. |

**Skor beban** menjawab "seberapa berat minggu ini terasa". Jam yang dijadwalkan dikalikan bobot kesulitan, lalu dibandingkan dengan jam luang:

`skor = round(Σ menit × bobot / menit jam luang × 100)`, dengan bobot 0,8, 0,9, 1, 1,2, dan 1,4 untuk kesulitan 1 sampai 5.

- 0 sampai 70 Lega, 71 sampai 100 Padat, di atas 100 Overload. Ambang ini sama dengan landing page.
- Skor tidak dibatasi 100. Hari yang jam luangnya penuh oleh tugas sulit bisa bernilai 116 walau jadwalnya muat; itu sinyal untuk beristirahat, bukan kesalahan jadwal.
- Sisa yang tidak muat ikut dihitung di minggu atribusinya, jadi minggu yang tidak cukup waktunya selalu di atas 100.
- Tanpa jam luang, skor kosong dan UI meminta pengguna mengisinya.

Bobot dipilih supaya tugas sangat sulit terasa sekitar 1,75 kali tugas sangat ringan (1,4 / 0,8). Angka ini titik awal; bobot pribadi di bawah menyesuaikannya dari rating sesi fokus.

## Papan tugas

| Kolom | Masuk ke sini ketika |
| --- | --- |
| Belum mulai | Tugas baru, atau dipindah manual. |
| Dikerjakan | Cicilan pertama ditandai selesai, atau dipindah manual. |
| Selesai | Seluruh jam selesai dicicil, atau dipindah manual. Tugas keluar dari jadwal walau masih ada sisa jam (pekerjaannya ternyata lebih kecil dari perkiraan). |

Membatalkan cicilan terakhir mengembalikan tugas ke Dikerjakan. Setiap cicilan yang ditandai atau dibatalkan dicatat di `progress_logs` beserta kesulitannya, sebagai dasar statistik mingguan dan kebiasaan pengguna.

Untuk minggu berjalan, kapasitas tetap memakai angka satu minggu penuh walau sebagian hari sudah lewat. Ini disengaja agar status minggu tidak berubah-ubah setiap hari; dapat ditinjau ulang bersama aturan kontributor kolektif.

## Roadmap tugas

Aturan di [`features/planner/domain/roadmap.ts`](../features/planner/domain/roadmap.ts), diuji di `roadmap.test.ts`.

- Model mengusulkan 2 sampai 8 langkah berurutan dengan ukuran relatif. Aplikasi menskalakan ukurannya ke sisa jam tugas (dibulatkan ke atas ke 30 menit), minimal satu slot per langkah, dan selisih pembulatan masuk ke langkah terbesar sehingga totalnya tepat.
- Bila sisa jam lebih sedikit dari jumlah langkah, hanya langkah awal yang disimpan.
- Tanggal target tidak disimpan. Setiap render, langkah yang belum selesai dijajarkan di atas cicilan terjadwal tugas itu secara berurutan; tanggal target adalah hari menit terakhir langkah itu dijadwalkan. Langkah yang tidak kebagian slot berlabel "belum ada slot".
- Langkah berikutnya (langkah pertama yang belum dicentang) tampil di kartu tugas, di Hari ini, dan di sesi fokus. Mencentang langkah tidak mengubah jam tugas.

## Sesi fokus

Aturan di [`features/planner/domain/wellbeing.ts`](../features/planner/domain/wellbeing.ts).

- Cicilan hari ini dipotong menjadi blok fokus sepanjang pengaturan (bawaan 30 menit) dengan jeda (bawaan 5 menit) di antaranya. Setiap jeda keempat adalah jeda panjang, tiga kali jeda biasa. Tidak ada jeda setelah blok terakhir.
- Jeda berjalan sendiri; blok fokus berikutnya menunggu tombol Mulai. Waktu dihitung dari stempel waktu, sehingga tab di latar belakang tetap akurat.
- Di akhir, waktu fokus yang terpakai dibulatkan ke 30 menit (minimal 30, maksimal cicilan hari ini) dan bisa diubah. Pengguna memberi rating 1 (ringan sekali) sampai 5 (berat sekali) atau melewatinya. Hasilnya dicatat sebagai progres bersumber `focus`.

## Kebiasaan dan bobot pribadi

- **Rasa berat per kesulitan**: rata-rata rating untuk satu tingkat kesulitan, dipakai setelah ada paling tidak 3 rating.
- **Bobot pribadi**: `bobot × (1 + 0,1 × (rasa berat − tingkat kesulitan))`, dibulatkan dua desimal dan dibatasi 0,5 sampai 2. Contoh: tugas sedang (3) yang rata-rata dinilai 4 berbobot 1,1. Bobot ini langsung dipakai untuk skor beban harian dan mingguan.
- Riwayat yang dibaca: 56 hari terakhir. Hari tersibuk diurutkan dari total menit per hari dalam seminggu. Rata-rata rating 7 hari terakhir dibandingkan dengan 7 hari sebelumnya.

## Catatan kesehatan belajar

Muncul di Hari ini, urut dari yang paling mendesak, masing-masing dengan satu tindakan:

| Catatan | Syarat |
| --- | --- |
| Hari ini terlalu berat | Skor hari ini di atas 100. |
| Minggu melewati batas | Salah satu dari dua minggu pertama berskor di atas 100. |
| Kerja belum terjadwal | Ada sisa yang tidak muat (rinciannya di daftar Belum muat di jadwal). |
| Hari padat beruntun | Tiga hari atau lebih berturut-turut dalam 7 hari ke depan berskor 90 ke atas. |
| Sesi terasa makin berat | Rata-rata rating 7 hari terakhir naik paling tidak 0,75 dari 7 hari sebelumnya. |
| Tidak ada hari istirahat | Ketujuh hari dipilih sebagai hari kerja. |

Catatan "Jeda hari ini" selalu tampil bila ada cicilan hari ini: jumlah sesi fokus, panjang jeda, dan jeda panjangnya.

## Statistik mingguan

Aturan di [`features/planner/domain/stats.ts`](../features/planner/domain/stats.ts), diuji di `stats.test.ts`. Untuk minggu Senin sampai Minggu yang dipilih (6 minggu terakhir): jam kerja bersih per hari (pembatalan mengurangi, tidak pernah di bawah nol), jumlah cicilan dan berapa yang lewat sesi fokus, rata-rata rating, tugas selesai (menurut `completed_at` di zona waktu profil) dan berapa yang sebelum tenggat, serta jam yang tersisa dari tugas yang selesai lebih cepat dari perkiraan.
