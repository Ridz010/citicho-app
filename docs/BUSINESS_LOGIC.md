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
| Urutan | Tenggat terdekat dahulu; seri diputus dengan ID. |
| Penyebaran | Round-robin satu slot per hari di jendela tenggat, sehingga satu tugas tidak menumpuk di satu hari. Hari awal mendapat slot lebih dulu bila tidak habis dibagi. |
| Pekerjaan selesai | Menit di `completed_minutes` dikurangkan dari estimasi. Tenggat dengan sisa nol tidak dijadwalkan. |
| Sisa yang tidak muat | Dilaporkan dengan alasan `overdue` (tenggat hari ini atau lewat), `capacity_missing` (kapasitas minggu itu kosong), atau `not_enough_time`. Menit terjadwal ditambah sisa selalu sama dengan sisa estimasi. |
| Atribusi minggu | Sisa `overdue` masuk minggu berjalan; sisa lain masuk minggu dari hari kerja terakhir sebelum tenggat. Beban minggu = terjadwal + sisa yang diatribusikan, lalu status memakai aturan Lega/Padat/Overload di atas. |
| Kapan dihitung ulang | Setiap kali halaman aplikasi dirender. Setiap aksi yang mengubah tenggat, progres, atau kapasitas memanggil `revalidatePath`. |
| Zona waktu | "Hari ini" dihitung di zona waktu profil (bawaan `Asia/Jakarta`). |

Untuk minggu berjalan, kapasitas tetap memakai angka satu minggu penuh walau sebagian hari sudah lewat. Ini disengaja agar status minggu tidak berubah-ubah setiap hari; dapat ditinjau ulang bersama aturan kontributor kolektif.
