# Verifikasi fondasi

Milestone 00.4, 6 Desember 2026. Pemeriksaan memakai halaman starter dari build produksi dengan rancangan 00.3 pada commit `47acd90`.

| Pemeriksaan | Hasil |
| --- | --- |
| `npm run build` | Kompilasi, TypeScript, dan pembuatan halaman statis berhasil. |
| `npm run lint` | 0 error. Satu peringatan penggunaan `<img>` di dalam CardNav. Landing mengirim logo sebagai elemen `Image`, sehingga cabang `<img>` itu tidak dipakai. |
| `npm run format:check -- app/page.tsx components/ui/button.tsx` | Kedua file sesuai format Prettier. |
| Edge, lebar 360 dan 1280 px | Lebar dokumen sama dengan viewport. Plus Jakarta Sans termuat, bahasa dokumen Indonesia, judul tab CitiCho. |
| CTA dan keyboard | CTA menggunakan latar #DBE64C dan teks #001F3F, berubah warna saat hover, lalu bergeser 2 px saat ditekan. Keempat tautan dapat menerima fokus yang terlihat melalui Tab. |
| Tiga contoh JSON dalam kontrak API | Contoh jadwal memuat alokasi 60 menit. Respons di bawah ambang hanya memuat minggu, status, dan pesan. Contoh lima kontributor menghasilkan 720/960 × 100 = 75%, berstatus Padat. |

## Cakupan tahap berikutnya

Pengujian fitur pribadi dimulai saat pengguna dapat menyimpan tenggat dan kapasitas, membaca cicilan hari ini, lalu mengubah rencana. Ketika API tersedia, uji otorisasi serta privasi dengan permintaan nyata untuk empat dan lima kontributor pada heatmap, laporan, dan kedua sisi simulasi. Pemeriksaan contoh JSON saat ini hanya memverifikasi isi kontrak.

## Akun, dashboard, dan asisten

10 Desember 2026, build produksi di `localhost:3100`, Edge headless, basis data Supabase setelah migrasi `20261210000000_personal_planner.sql`.

### Otomatis

| Pemeriksaan | Hasil |
| --- | --- |
| `npm test` | 29 uji Vitest lulus: pembagian jadwal (urutan tenggat, hari libur, kapasitas habis, alasan tidak muat), validasi formulir, dan normalisasi jawaban asisten. |
| `npm run typecheck`, `npm run build` | Lulus. `/login` dan `/signup` statis, halaman dashboard Partial Prerender, `/auth/callback` dinamis. |
| `npm run lint` | 0 error, satu peringatan `<img>` di CardNav (sejak PHASE 00). |

### Tanpa basis data

| Alur | Hasil |
| --- | --- |
| Membuka `/dashboard` tanpa sesi | Diarahkan ke `/login?next=/dashboard`. |
| Halaman masuk dan daftar | Tampil tanpa overflow pada 1280, 375, dan 320 px. Validasi kosong, email atau sandi salah (email tetap terisi), tombol lihat sandi, salin email demo, dan ganti bahasa serta tema bekerja. |
| `next` ke situs luar, kode callback rusak | `next` diabaikan, callback rusak kembali ke halaman masuk dengan pesan. |
| Masuk demo saat tabel belum ada | Pesan "Database belum siap" tampil dan pengunjung tidak tertinggal dalam keadaan masuk. |
| Keyboard | Urutan Tab sesuai tampilan, setiap kontrol memiliki outline 2 px. |

### Dengan basis data

| Alur | Hasil |
| --- | --- |
| Masuk demo, reset data demo | Masuk ke `/dashboard`, lima tenggat contoh dan dua cicilan hari ini tampil. |
| Selesai dicicil, lalu Urungkan | Toast "Cicilan … tercatat." muncul dan progres kembali setelah urungkan. |
| Minta saran | Saran GPT-4o mini tampil beserta keterangan sumbernya. |
| Isi formulir dari kalimat | "Makalah sejarah kumpul tanggal 28 bulan ini, kira-kira 5 jam" menjadi judul Makalah sejarah, tanggal 2026-12-28, 5 jam. Tidak ada yang tersimpan sebelum Simpan ditekan. |
| Tambah, validasi, ubah, hapus, urungkan hapus | Semua bekerja, daftar diperbarui tanpa muat ulang. Nama kosong menampilkan "Wajib diisi.". |
| Saring Aktif dan Selesai | `aria-pressed` berpindah, daftar Selesai menampilkan catatan kosong. |
| Jadwal Cicil | Pindah minggu maju dan mundur, waktu luang khusus minggu tersimpan lalu kembali ke bawaan. |
| Pengaturan | Jam luang tersimpan dan tetap setelah muat ulang. |
| 375 dan 320 px | Empat halaman dashboard tanpa overflow horizontal. |
| Tema gelap | Diperiksa lewat tangkapan layar halaman Hari ini. |
| Keluar | Kembali ke halaman masuk, `/dashboard` tidak bisa dibuka lagi. |

Belum diuji: email konfirmasi pendaftaran sampai tautan diklik (perlu kotak masuk nyata), batas 20 permintaan asisten per jam, dan konflik versi saat dua tab mengubah tenggat yang sama.

## Revisi dashboard tahap 1

11 Desember 2026, build produksi di `localhost:3100`, Edge headless, setelah migrasi `20261211000000_task_board_and_progress.sql`.

| Pemeriksaan | Hasil |
| --- | --- |
| `npm test` | 42 uji lulus, termasuk urutan tenggat lalu kesulitan, kolom Selesai keluar dari jadwal, skor beban berbobot tanpa melebihi jam luang, aturan prioritas, tanggal berformat timestamp dari model, dan JSON yang dibungkus teks. |
| Diagnosis asisten | Kunci valid, tetapi OpenRouter menjawab 402 (kredit habis). Empat model gratis dibandingkan; `nvidia/nemotron-3.5-super-vl:free` dengan reasoning mati menjawab JSON valid dalam 3,5 sampai 7 detik dengan tanggal "Senin depan" yang benar. |
| Skor beban | Hari ini menampilkan skor minggu 53 (Lega) dan penggaris 6 ruas; minggu ujian dengan kapasitas setengah tercatat 106 (Overload). |
| Saran AI | Tiga saran dari `nemotron-3.5-super-vl`, dimulai dari tugas prioritas tinggi. |
| Papan | Data demo terbagi 3/2/1 ke Belum mulai, Dikerjakan, Selesai. Tombol Mulai kerjakan lalu Urungkan, Tandai selesai lalu Buka lagi, dan seret kartu ke kolom lain semuanya memindah kartu dan menampilkan toast. |
| Daftar | Tombol Daftar menampilkan semua tugas dan pilihan tetap setelah muat ulang. |
| Tambah dengan asisten | "Laporan praktikum fisika bandul kumpul Senin depan, sekitar 4 jam, materinya susah" menjadi tanggal 2026-12-14, 4 jam, kesulitan 4, dan catatan terisi. Kesulitan bisa diganti sebelum disimpan dan saat diubah. |
| Selesai dicicil | Toast muncul dan kartu pindah ke Dikerjakan. |
| Jadwal | Skor minggu tampil; tampilan Daftar menampilkan hari yang berisi pekerjaan beserta kesulitannya. |
| Akun baru (dibuat dan dihapus lewat Admin API) | Panduan tiga langkah tampil; setelah jam luang disimpan langkah 1 tercentang dan tombolnya berganti ke Tambah tugas. Keadaan kosong di Tugas dan Jadwal tampil. |
| 375 dan 320 px | Hari ini, Tugas, dan Jadwal tanpa overflow horizontal. |
| Tema gelap | Papan dan kartu terbaca; tangkapan layar diperiksa. |
| Console | Tidak ada error di seluruh alur. |

## Revisi tahap 2: file, roadmap, sesi fokus, statistik, konsultasi

11 Desember 2026, build produksi di `localhost:3100`, Edge headless, akun demo, basis data setelah migrasi ketiga. Asisten memakai model gratis `nvidia/nemotron-3.5-super-vl:free`.

| Pemeriksaan | Hasil |
| --- | --- |
| `npm test` | 70 uji lulus, termasuk roadmap (skala menit, penanggalan dari jadwal), sesi fokus dan jeda, kebiasaan dan bobot pribadi, catatan kesehatan belajar, statistik mingguan, draf banyak tugas, deteksi jenis file dari byte, dan pembersihan jawaban konsultasi. |
| Hari ini | Catatan untukmu tampil (hari berat, minggu melewati batas, hari padat beruntun, jeda hari ini). Langkah berikutnya tampil di bawah tugas. |
| Sesi fokus | Mulai, hitung mundur (29:58 setelah 2 detik), judul tab ikut berubah, jeda, lewati bagian (pesan "Waktunya jeda"), selesai sekarang, rating "Berat", simpan: progres tercatat. |
| Roadmap demo | 4 langkah, langkah pertama selesai, target tanggal dari jadwal. Centang dan batal centang langkah tersimpan. |
| Roadmap AI | Esai: 8 langkah dengan target 14 dan 15 Desember. |
| Banyak tugas dari teks | 3 baris, tenggat tiap tugas terbaca (15 Desember untuk yang pertama), 3 alasan kesulitan. Baris kosong manual ditandai "Wajib diisi." dan tidak ada yang tersimpan; setelah dihapus, 3 tugas tersimpan dan muncul di papan. |
| File PDF | 2 tugas: halaman login (18 Des, kesulitan 3) dan laporan performa (28 Des, kesulitan 4), dengan alasan. |
| File DOCX | 1 tugas statistika (16 Des, kesulitan 3). |
| Foto (PNG) | Percobaan pertama: OpenRouter 504 (provider gratis kehabisan waktu, cadangan sedang dibatasi). Sejak itu 502 dan 504 ditampilkan sebagai "model gratis sedang ramai". Percobaan ulang: 2 tugas terbaca dari gambar. |
| File palsu `.docx` | Ditolak sebelum model dipanggil: "Jenis file ini belum bisa dibaca". |
| Statistik | Minggu ini 2,5 j, 3 cicilan (3 lewat fokus), 1 tugas selesai, rasa berat 4,3. Tujuh batang, ganti ke minggu lalu, tabel bobot (sedang ×1,08, sangat sulit ×1,35). |
| Konsultasi | Jawaban menyebut tugas, tenggat, dan langkah roadmap yang benar; tetap ada setelah muat ulang; Hapus percakapan bekerja. |
| Panduan | 7 bagian, tautan isi menggulir ke bagian, tautan ke halaman Tugas bekerja. |
| Pengaturan sesi fokus | 45/10 menit tersimpan dan dipakai catatan Jeda hari ini, lalu dikembalikan ke 30/5. |
| Navigasi | Hari ini, Tugas, Jadwal Cicil, Statistik, Tanya asisten, Panduan, Pengaturan; semua punya halaman. |
| Lebar 375 dan 320 px | Tidak ada overflow horizontal di keenam halaman aplikasi dan di panel banyak tugas. |
| Tema gelap dan terang | Hari ini, Statistik, Tugas, Tanya asisten, Panduan diperiksa lewat tangkapan layar. |
| Console | Tidak ada error. |

## QA 16 Desember 2026

Laporan lengkap, termasuk kasus uji, bug yang ditemukan dan diperbaiki, serta batasan yang tersisa, ada di [Laporan QA](QA_REPORT.md).

| Pemeriksaan | Hasil |
| --- | --- |
| `npm test` | 149 uji lulus dari 15 file, termasuk `mentions.test.ts` dan `contribution.test.ts`. |
| Uji SQL | Ketujuh migrasi pada Postgres 18 lokal, lalu `collaboration.sql`, `group-tasks.sql`, dan `mentions.sql` (termasuk hapus notifikasi) lulus. |
| `npm run typecheck`, `npm run lint`, `npm run build` | Lulus; 1 peringatan ESLint lama. |
| Visual | 24 tangkapan layar (Edge headless, 1440 px dan 390 px), tanpa error halaman atau console. Sembilan bug tampilan diperbaiki lalu diambil ulang. |
