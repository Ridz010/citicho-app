# Laporan QA CitiCho

**Tanggal:** 16 Desember 2026
**Cakupan:** seluruh aplikasi, dengan fokus pada perubahan tahap ini: perbaikan kontribusi, Wrapped dan bagikan progres saat 0, alur sosial, daftar pengguna, tag di obrolan, kartu kontribusi, Peta Beban yang lebih mudah dibaca, section Bersama di landing, Panduan publik, bantuan "?" di dashboard, animasi, dan penghapusan notifikasi.

## Ringkasan

| | Hasil |
| --- | --- |
| Uji unit (Vitest) | **149 lulus** dari 15 file |
| Uji database (Postgres 18, 7 migrasi) | `collaboration.sql`, `group-tasks.sql`, dan `mentions.sql` **lulus semua** |
| TypeScript | Bersih |
| ESLint | 0 error, 1 peringatan lama (`<img>` di CardNav) |
| Build produksi | Berhasil; `/panduan`, `/login`, dan `/signup` statis |
| Pemeriksaan visual | 24 halaman dan keadaan diambil gambarnya, **0 error** halaman atau console |
| Bug ditemukan saat QA | **9**, semuanya diperbaiki dan diperiksa ulang |
| Batasan yang tersisa | 6, dicatat di bawah |

## 1. Lingkungan

| Komponen | Versi atau keterangan |
| --- | --- |
| Aplikasi | Next.js 16.5, React 19, `next dev` di `localhost:3000` |
| Database untuk uji SQL | Postgres 18 lokal sekali pakai (`initdb --lc-messages=C`), semua migrasi dijalankan berurutan bersama stub Supabase. Proyek Supabase sungguhan **tidak** disentuh. |
| Database untuk uji visual | Proyek Supabase pengembang, akun demo Alya |
| Browser | Microsoft Edge headless (Chromium) lewat Puppeteer, 1440 × 900 dan 390 × 844 (ponsel, 2×) |
| Sistem | Windows 11 |

## 2. Pendekatan

1. **Uji otomatis berlapis.** Aturan murni diuji dengan Vitest (domain), dan aturan keamanan diuji langsung di Postgres dengan beberapa akun bergantian. Contoh aturan yang diuji di database: RLS, trigger, siapa boleh menghapus notifikasi siapa.
2. **Uji eksploratif visual.** Setiap halaman dibuka sebagai akun demo dan diambil gambarnya. Gambarnya diperiksa satu per satu untuk tata letak, keterbacaan, kontras, konsistensi angka, dan teks yang terpotong. Error halaman dan console direkam otomatis.
3. **Perbaikan lalu ulang.** Setiap bug diperbaiki di kode, lalu halaman diambil gambarnya lagi dan seluruh uji otomatis dijalankan ulang.

## 3. Kasus uji

Status: ✅ lulus · 🔧 bug ditemukan, diperbaiki, lalu lulus · ⚠️ lulus dengan catatan

### Ruang pribadi

| ID | Kasus | Hasil yang diharapkan | Status |
| --- | --- | --- | --- |
| P-01 | Tandai tugas selesai di papan | Sisa menit dicatat sebagai kerja hari ini (sumber cicilan), sehingga streak, kontribusi kelompok, dan Wrapped ikut naik | 🔧 sebelumnya tidak tercatat, sekarang lulus |
| P-02 | Urungkan setelah tandai selesai | Kartu kembali ke kolom asal dan menit yang tadi diisi ditarik | ✅ |
| P-03 | Wrapped pribadi untuk akun tanpa kerja | Ajakan mulai, bukan kartu berisi 0 | ✅ |
| P-04 | Tombol "?" di Skor beban, Streak, Cicilan hari ini, Empat minggu, Streak bersama | Popover terbuka, tertutup dengan Esc atau klik di luar | ✅ |
| P-05 | Panduan dashboard | Langkah muncul berurutan; tanpa animasi saat gerak dikurangi | ✅ |
| P-06 | Halaman Hari ini, Tugas, Jadwal, Statistik, Wrapped, Asisten, Pengaturan | Tanpa error, tanpa teks terpotong | ✅ |

### Belajar bersama

| ID | Kasus | Hasil yang diharapkan | Status |
| --- | --- | --- | --- |
| S-01 | Daftar pengguna | 12 orang per halaman, bisa disaring, ada Muat lagi; teman dan permintaan tertunda tidak muncul | ✅ |
| S-02 | Cara memulai bersama teman | 4 langkah tercentang otomatis, langkah berikutnya disorot | 🔧 teks langkah meregang mengikuti tinggi kartu sebelahnya |
| S-03 | Avatar anggota bernama "Alya (Kamu)" | Inisial "A" | 🔧 sebelumnya tampil "A(" |
| S-04 | Tag lewat tombol Tag atau `@` | Daftar anggota dengan "Semua anggota" di atas; nama tersisip | ✅ |
| S-05 | Tag yang diketik manual tanpa memilih dari daftar | Tetap dikenali sebagai tag | 🔧 sebelumnya hanya nama yang dipilih dari daftar yang dikenali |
| S-06 | Tag ke orang luar kelompok atau ke diri sendiri | Dibuang oleh database | ✅ (`mentions.sql`) |
| S-07 | @semua | Semua anggota kecuali pengirim mendapat notifikasi tag | ✅ (`mentions.sql`) |
| S-08 | Bagikan progres saat 0 menit atau streak 0 | Tombol nonaktif dengan alasan tertulis; server menolak `nothing_to_share` | ✅ |
| S-09 | Kartu progres lama bernilai 0 di riwayat obrolan | Ditampilkan "Belum ada progres", bukan "0 j" | 🔧 |
| S-10 | Pembagian tugas: anggota yang 100% selesai | Batangnya penuh hijau | 🔧 sebelumnya batang diskalakan ke anggota dengan jam terbanyak, jadi "100% selesai" tampak hampir kosong |
| S-11 | Kartu Kontribusi anggota | Batang jam 7 hari, titik hari, paling aktif; anggota privat "menit tidak dibagikan" | 🔧 titik hari memakai huruf tunggal yang ambigu (S/S, K/J), sekarang memakai tanggal |
| S-12 | Kalender 14 hari terakhir untuk kelompok yang baru 3 hari | Sel kecil rata kiri | 🔧 sebelumnya 3 sel meregang menjadi kotak raksasa |
| S-13 | Peta Beban: sel Overload | Teks terbaca di atas biru | 🔧 kontras teks kurang |
| S-14 | Peta Beban: kartu anggota | Tinggi mengikuti isi | 🔧 kartu meregang |
| S-15 | Wrapped Bersama dengan kontribusi 0 | Tidak bisa dibuat; server menolak `nothing_to_wrap`; snapshot kosong lama disembunyikan | ✅ |
| S-16 | Tugas Kelompok: ambil bagian | Hanya planner pengambil yang berubah | ✅ (`group-tasks.sql`) |
| S-17 | Tab Tugas saat anggota lain mengambil bagian | Halaman menyegarkan diri (Realtime pada pesan sistem, cadangan 60 detik) | ✅ |
| S-18 | Delapan tab kelompok | Tanpa error | ✅ |

### Notifikasi

| ID | Kasus | Hasil yang diharapkan | Status |
| --- | --- | --- | --- |
| N-01 | Hapus satu notifikasi (×) | Hilang seketika, lalu toast "1 notifikasi dihapus." | ✅ |
| N-02 | Hapus yang sudah dibaca | Hanya yang sudah dibaca terhapus | ✅ |
| N-03 | Hapus semua | Konfirmasi dulu; Batal tidak menghapus apa pun | ✅ |
| N-04 | Konfirmasi terbuka lalu menu ditutup | Konfirmasi tertutup saat menu dibuka lagi | ✅ |
| N-05 | Gagal menghapus (server menolak) | Pesan error dan daftar dimuat ulang | ✅ (dari kode; tidak dipicu sungguhan) |
| N-06 | Akun A mencoba menghapus notifikasi akun B | Ditolak database; notifikasi B tetap ada | ✅ (`mentions.sql`) |
| N-07 | Hapus semua oleh akun A | Hanya notifikasi A yang terhapus | ✅ (`mentions.sql`) |
| N-08 | Notifikasi tag | Membuka obrolan kelompok | ✅ |

### Halaman publik

| ID | Kasus | Hasil yang diharapkan | Status |
| --- | --- | --- | --- |
| L-01 | Section Bersama | Empat langkah bergambar, tautan ke Panduan | ✅ |
| L-02 | Tautan "Bersama" di navigasi | Menggulir ke section | ⚠️ lihat batasan 2 |
| L-03 | `/panduan` tanpa masuk | Terbuka, statis, daftar isi bekerja | ✅ |
| L-04 | Landing di ponsel 390 px | Tanpa overflow horizontal | ✅ |

## 4. Bug yang ditemukan saat QA

| # | Bug | Dampak | Tingkat | Perbaikan |
| --- | --- | --- | --- | --- |
| 1 | Batang Pembagian tugas diskalakan ke anggota dengan jam terbanyak | Anggota yang sudah 100% selesai tampak belum bekerja | Sedang | Setiap batang kini penuh untuk anggota itu sendiri (hijau selesai, kuning sisa), di `GroupTasksView.tsx` |
| 2 | Tag yang diketik manual tidak dikenali | Teman tidak mendapat notifikasi walau namanya ditulis dengan @ | Sedang | Tag dicocokkan dengan nama semua anggota lain, di `GroupChat.tsx` |
| 3 | Teks sel Overload kurang kontras | Sulit dibaca, gagal kontras WCAG | Sedang | Teks memakai warna foreground Overload |
| 4 | Kalender 14 hari meregang pada kelompok baru | Tiga kotak raksasa, sulit dibaca | Rendah | Lebar sel dibatasi 2rem dan rata kiri, di `GroupStreakView.tsx` |
| 5 | Kartu progres lama "0 j" | Terlihat seperti bug walau terkirim sebelum aturan baru | Rendah | Ditampilkan "Belum ada progres" |
| 6 | Huruf hari tunggal di kartu Kontribusi | S (Selasa/Sabtu) dan K/J ambigu | Rendah | Diganti nomor tanggal |
| 7 | Inisial "A(" untuk "Alya (Kamu)" | Avatar janggal | Rendah | Keterangan dalam kurung dan simbol dibuang sebelum mengambil inisial |
| 8 | Teks langkah "Cara memulai" meregang | Jarak kosong besar | Rendah | Isi kartu rata atas |
| 9 | Kartu anggota Peta Beban meregang | Jarak kosong besar | Rendah | Isi kartu rata atas |

Bug penting yang diperbaiki sebelum QA ini (tahap sebelumnya): menandai tugas selesai tidak mencatat kontribusi, Wrapped Bersama bisa dicetak saat kontribusi 0, dan kartu progres 0 bisa dikirim.

## 5. Batasan yang tersisa

1. **Menyeret kartu keluar dari Selesai tidak menarik menit.** Hanya tombol **Urungkan** pada pesan konfirmasi yang menarik menit yang tadi diisi. Bila kartu diseret kembali ke Dikerjakan, menit tetap tercatat. Hal ini disengaja: kerja yang sudah dicatat bisa saja memang sudah dikerjakan.
2. **Garis fokus di section landing.** Membuka landing lewat tautan `#bersama` (atau section lain) menampilkan garis fokus di sekeliling section. Penyebabnya aturan `:focus-visible` global untuk aksesibilitas keyboard. Ini masalah kosmetik yang sudah ada sebelumnya.
3. **Akun demo dipakai bersama.** Pengunjung bisa melihat dan mengubah data satu sama lain. Tombol Reset mengembalikan data contoh, tetapi juga menghapus isian pengunjung lain di bagian bersama. Karena itu Reset **tidak** ditekan saat QA, dan nama asli pengunjung disamarkan di tangkapan layar.
4. **Migrasi 7 (`chat_mentions`) belum dipastikan ada di proyek Supabase.** Migrasi ini sudah diuji di Postgres lokal. Tanpanya, tag tetap tampil di obrolan, tetapi notifikasi tag dan pembersihan tag oleh database tidak berjalan. Jalankan migrasinya di Supabase sebelum demo.
5. **Zona waktu.** Kontribusi dinilai dengan "hari ini" milik pemanggil, jadi anggota di zona waktu berbeda bisa melihat batas hari bergeser beberapa jam.
6. **Batas senggolan** dijaga trigger dengan hitungan. Dua senggolan yang tiba pada milidetik yang sama bisa melewati batas tiga per hari satu kali.

## 6. Yang belum diuji pada putaran ini

- Halaman kelompok di lebar ponsel (landing dan halaman pribadi sudah diuji di putaran sebelumnya).
- Mode gelap untuk komponen baru (kartu Kontribusi, tabel Peta Beban, menu notifikasi).
- Pembaca layar secara manual. Label `aria` sudah dipasang, tetapi belum dicoba dengan NVDA atau VoiceOver.
- Realtime antar dua akun yang aktif bersamaan pada proyek Supabase. Yang sudah diuji hanya jalur cadangan dan penyegaran halaman.

## 7. Cara mengulang

```sh
npm test            # Vitest, 149 uji
npm run typecheck
npm run lint
npm run build
```

Uji database: ikuti [`supabase/tests/README.md`](../supabase/tests/README.md). Postgres harus dibuat dengan `--lc-messages=C`, karena uji mencocokkan teks error berbahasa Inggris.
