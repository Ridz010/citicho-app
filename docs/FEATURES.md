# Fitur CitiCho

Dokumen ini menjelaskan setiap fitur CitiCho beserta tangkapan layarnya. Ditulis untuk pembaca non-teknis: apa yang dilihat pengguna, apa yang bisa dilakukan, dan aturan apa yang berlaku. Rincian teknis ada di [Arsitektur](ARCHITECTURE.md) dan [Aturan bisnis](BUSINESS_LOGIC.md).

> **Tentang tangkapan layar.** Semua gambar diambil dari aplikasi yang berjalan (16 Desember 2026), masuk sebagai akun demo **Alya**. Akun demo dipakai bersama oleh pengunjung, jadi sebagian datanya diketik pengunjung lain. Nama pengguna asli, nama kelompok, dan judul tugas mereka **disamarkan** di gambar (misalnya menjadi "Anisa", "Citra", "Kelompok Pemrograman Web") untuk menjaga privasi. Angka dan tata letak tidak diubah.

## Daftar isi

1. [Halaman publik](#1-halaman-publik): landing page, section Bersama, Panduan publik, Masuk
2. [Ruang pribadi](#2-ruang-pribadi): Hari ini, Tugas, Jadwal Cicil, Statistik, Wrapped, Tanya asisten, Panduan, Pengaturan
3. [Belajar bersama](#3-belajar-bersama): teman, kelompok, Tugas Kelompok, obrolan dan tag, streak kelompok, kontribusi, Peta Beban, Wrapped Bersama
4. [Notifikasi](#4-notifikasi): lonceng, tandai dibaca, hapus satu, hapus yang dibaca, hapus semua
5. [Hal yang berlaku di semua halaman](#5-hal-yang-berlaku-di-semua-halaman)

---

## 1. Halaman publik

### Landing page (`/`)

![Landing page](screenshots/01-landing.png)

Halaman pertama yang dilihat calon pengguna. Hero memperlihatkan inti CitiCho: tugas 6 jam yang tenggatnya Jumat dibagi ke Senin sampai Rabu. Tenggatnya bisa digeser dengan mouse, sentuhan, atau tombol panah, dan cicilannya ikut berpindah. Section berikutnya menjelaskan masalah (semua dikerjakan di dua malam terakhir), manfaat, cara kerja, fitur, demo, dan FAQ.

| Di layar kecil | |
| --- | --- |
| ![Landing di ponsel](screenshots/05-landing-mobile.png) | Semua section menyesuaikan lebar ponsel (diuji 390, 375, dan 320 px). Navigasi berganti menjadi menu kartu. |

### Section "Bersama"

![Section Bersama di landing page](screenshots/02-landing-bersama.png)

Section baru yang memperkenalkan fitur sosial dalam empat langkah bergambar: tambah teman, buat kelompok, bagi tugas, jaga streak bersama. Ada tautan ke Panduan publik untuk penjelasan lengkap.

### Panduan publik (`/panduan`)

![Panduan publik](screenshots/03-panduan-publik.png)

Halaman yang bisa dibaca **tanpa akun**. Isinya: alur pemakaian tujuh langkah, cara jadwal dibuat, arti Skor Beban, prioritas dan papan tugas, apa yang dikerjakan asisten, sesi fokus, catatan kesehatan belajar, arti setiap angka dan peta, streak bersama, Tugas Kelompok, serta data dan akun demo. Daftar isi di kanan melompat ke bagiannya.

### Masuk dan akun demo (`/login`)

![Halaman Masuk](screenshots/04-login.png)

Masuk dengan email, atau satu klik ke salah satu dari tiga akun demo (Alya, Raka, Nadia). Ketiganya akun sungguhan yang saling berteman, jadi alur dua orang bisa dicoba dengan membuka jendela privat sebagai akun lain.

---

## 2. Ruang pribadi

Alurnya digambarkan di bawah. Penjelasan setiap langkah ada di [Alur pengguna](USER_FLOW.md).

![Alur pribadi](images/alur-pribadi.svg)

### Hari ini (`/dashboard`)

![Halaman Hari ini](screenshots/10-hari-ini.png)

Satu pertanyaan yang dijawab: **apa yang dicicil hari ini?**

- **Cicilan hari ini.** Setiap kotak berarti 30 menit. Tombol **Mulai fokus** membuka timer, **Selesai dicicil** mencatat satu cicilan.
- **Skor beban** minggu ini dan hari ini, beserta artinya dalam kalimat biasa.
- **Streak mencicil** pribadi dengan kalender dan lencana (3, 7, 14, 21, 30, 50 hari).
- **Streak bersama**: kelompok yang paling butuh perhatian hari ini.
- **Catatan untukmu**: peringatan saat beban berlebih, misalnya hari berat, minggu melewati batas, atau hari padat beruntun, masing-masing dengan satu tindakan.
- **Tenggat terdekat**, **Belum muat di jadwal** (bagian yang tidak muat beserta alasannya), dan **Empat minggu ke depan**.
- **Tombol "?"** di samping judul Skor beban, Streak, Cicilan hari ini, Empat minggu, dan Streak bersama membuka penjelasan singkat. Bisa ditutup dengan Esc atau klik di luar.

### Tugas (`/dashboard/deadlines`)

![Papan tugas](screenshots/11-tugas.png)

Papan dengan tiga kolom: **Belum mulai**, **Dikerjakan**, **Selesai**. Kartu bisa digeser antarkolom atau dipindah dengan tombol. Ada juga tampilan **Daftar**.

- **Tambah tugas** dengan tiga cara: isi sendiri, satu kalimat ke asisten ("laporan fisika kumpul Senin depan, 4 jam, susah"), atau unggah file soal (PDF, Word, teks, foto).
- **Prioritas** dihitung otomatis dari tenggat dan tingkat kesulitan.
- **Roadmap** memecah tugas menjadi 2 sampai 8 langkah bertanggal.
- **Tandai selesai mencatat kerja.** Sisa menit tugas dicatat sebagai kerja hari ini, sehingga ikut streak, kontribusi kelompok, dan Wrapped. Notifikasinya punya tombol **Urungkan** yang menarik kembali menit itu.

### Jadwal Cicil (`/dashboard/schedule`)

![Jadwal Cicil](screenshots/12-jadwal.png)

Kalender mingguan hasil hitungan otomatis. Tugas dengan tenggat terdekat dikerjakan dulu, dan yang lebih sulit didahulukan bila tenggatnya sama. Jadwal tidak pernah melebihi jam luang. Waktu luang bisa diubah khusus untuk satu minggu, misalnya saat minggu ujian. Hari libur ditandai.

### Statistik (`/dashboard/stats`)

![Statistik mingguan](screenshots/13-statistik.png)

Rekap mingguan: jam kerja, jumlah cicilan (lewat fokus atau manual), tugas selesai, dan rata-rata rasa berat dari rating sesi fokus. Tabel kebiasaan menunjukkan bobot pribadi per tingkat kesulitan, yang dipelajari dari rating.

### Wrapped (`/dashboard/wrapped`)

![Wrapped pribadi](screenshots/14-wrapped.png)

Rekap 7 atau 28 hari terakhir dalam tujuh kartu bergaya story, yang bisa digeser atau berjalan sendiri dan punya tombol jeda. Angkanya dibandingkan dengan periode sebelumnya. Kartu bisa dibagikan sebagai gambar, diunduh, atau dikirim ke WhatsApp, Telegram, dan X, dan isinya hanya angka tanpa nama tugas. Wrapped hanya muncul bila ada kerja yang tercatat. Akun yang belum mengerjakan apa pun melihat ajakan, bukan kartu berisi nol.

### Tanya asisten (`/dashboard/assistant`)

![Tanya asisten](screenshots/15-asisten.png)

Asisten AI (lewat OpenRouter, maks. 20 permintaan per jam) membaca tugas, Skor Beban, dan kebiasaan, lalu memberi paling banyak tiga saran. Asisten tidak menyimpan apa pun tanpa persetujuan. Percakapan konsultasi tersimpan dan bisa dihapus.

### Panduan di dashboard (`/dashboard/guide`)

![Panduan di dashboard](screenshots/16-panduan-dashboard.png)

Isinya sama dengan Panduan publik, dengan tautan langsung ke halaman yang dibahas. Langkah-langkahnya muncul berurutan dengan animasi ringan, dan animasi mati bila pengguna memilih gerak dikurangi.

### Pengaturan (`/dashboard/settings`)

![Pengaturan](screenshots/17-pengaturan.png)

Nama panggilan, jam luang per minggu, hari kerja (hari yang tidak dipilih tetap kosong di jadwal), panjang sesi fokus dan jeda, username, dan tujuh saklar notifikasi sosial. Bahasa dan tema diganti dari tombol di header, bukan di sini.

---

## 3. Belajar bersama

![Alur kelompok](images/alur-kelompok.svg)

### Halaman Streak bersama (`/dashboard/streak`)

![Halaman Streak bersama](screenshots/20-streak-bersama.png)

- **Cara memulai bersama teman**: empat langkah yang tercentang otomatis saat dikerjakan, dan langkah berikutnya disorot kuning.
- **Pilih dari daftar pengguna**: tidak perlu hafal username. Daftar memuat 12 orang sekaligus, bisa disaring dengan mengetik nama, dan punya tombol **Muat lagi**. Orang yang sudah berteman atau sedang menunggu jawaban tidak muncul lagi.
- **Cari username** untuk yang sudah tahu username temannya.
- Daftar teman, permintaan masuk, undangan kelompok, dan **Buat kelompok**.
- **Aturan streak kelompok** dijelaskan di kolom kanan: bedanya dengan streak pribadi, kapan putus, dan penyelamat.

### Ringkasan kelompok

![Ringkasan kelompok](screenshots/21-kelompok-ringkasan.png)

Header kelompok dengan delapan tab: **Ringkasan · Tugas · Obrolan · Streak · Peta Beban · Anggota · Wrapped · Pengaturan**. Ringkasan berisi streak kelompok, siapa yang sudah berkontribusi hari ini, kartu **Kontribusi anggota**, tugas kelompok yang berjalan, dan pengumuman terbaru.

### Tugas Kelompok (tab Tugas)

![Tugas Kelompok](screenshots/22-kelompok-tugas.png)

Tugas bersama dipecah menjadi bagian, lalu setiap anggota **mengambil sendiri** bagiannya.

- Tiga cara membuat tugas, sama seperti tugas pribadi: isi sendiri, satu kalimat ke asisten, atau dari file soal. Asisten memecah tugas per hasil kerja dan tidak pernah menunjuk orang.
- **Ambil** memasukkan bagian ke planner pribadi pengambil, dan hanya planner orang itu. Dari sana bagian itu menjadi tugas biasa yang dijadwal, dihitung di Skor Beban, dan dikerjakan dengan sesi fokus.
- Progres mengalir balik: cicilan di planner pribadi menaikkan progres bagian.
- **Pembagian tugas** (kanan): setiap anggota punya satu batang. Hijau berarti jam yang sudah selesai, kuning berarti sisanya, dan persentasenya tertulis di bawah batang.
- **Cara kerja Tugas Kelompok**: langkah-langkah yang bisa dilipat setelah ada tugas. Ada juga petunjuk bagian mana yang bisa diambil berikutnya.
- Halaman ini menyegarkan diri saat anggota lain mengambil atau menyelesaikan bagian.
- Pembuat atau pemilik bisa mengubah nama, deadline, dan kesulitan. Planner pemegang bagian tidak ikut berubah; mereka sendiri yang memilih **Samakan di planner-ku**.

### Obrolan, tag, dan kartu progres (tab Obrolan)

![Obrolan kelompok](screenshots/23-kelompok-obrolan.png)

![Memilih anggota untuk ditag](screenshots/30-tag-anggota.png)

- Pesan realtime, balasan, reaksi emoji, dan pengumuman dari pemilik. Pesan sistem mencatat kejadian di kelompok, misalnya bagian yang diambil atau hari streak yang lengkap.
- **Tag anggota**: ketik `@` atau tekan **Tag**, lalu pilih nama, atau **Semua anggota (@semua)**. Yang ditag mendapat notifikasi khusus, dan pesannya diberi tanda "Kamu ditag". Database hanya menyimpan tag ke anggota kelompok itu.
- **Bagikan progres**: kirim kartu "Kontribusi hari ini" atau "Streak pribadiku". Tombolnya **nonaktif bila angkanya 0**, dengan alasan yang tertulis, dan server juga menolaknya. Kartu lama bernilai 0 yang terkirim sebelum aturan ini ditampilkan sebagai "Belum ada progres".
- Kartu progres hanya berisi angka, tanpa nama tugas, catatan, atau jadwal.

### Streak kelompok dan kontribusi (tab Streak)

![Streak kelompok](screenshots/24-kelompok-streak.png)

- **Hari bersama** bertambah saat setiap anggota yang bekerja hari itu berkontribusi minimal 30 menit. Kerja satu orang tidak menggantikan orang lain.
- **Penyelamat streak**: menjembatani satu hari yang terlewat. Setiap kelompok mulai dengan 1 penyelamat, dan dapat 1 lagi setiap 7 hari terjaga (maks. 2).
- **Senggol** anggota yang belum berkontribusi, dengan kalimat penyemangat. Batasnya 1 per orang per hari dan 3 per hari.
- **Kontribusi anggota**: batang jam per anggota selama 7 hari terakhir, titik bertanggal untuk hari yang dikerjakan, dan siapa yang paling aktif. Anggota yang memilih Privat tampil "menit tidak dibagikan".
- **14 hari terakhir**: satu baris per anggota dan satu baris kelompok. Hijau berarti berkontribusi, abu berarti terlewat, garis putus-putus berarti libur, dan bergaris kuning berarti hari ini.

![Dari kerja ke kontribusi](images/alur-kontribusi.svg)

### Peta Beban kelompok (tab Peta Beban)

![Peta Beban kelompok](screenshots/25-kelompok-peta-beban.png)

- **Tabel beban**: satu baris per anggota, dengan kolom hari ini dan empat minggu ke depan. Setiap sel berisi Skor Beban dan warnanya: hijau Lega, kuning Padat, biru Overload. Baris nilai tengah ada di bawah, dan legenda menjelaskan warna.
- **Kartu anggota**: peta harian empat minggu dengan nama hari dan tanggal, untuk anggota yang berbagi Rinci.
- Angkanya dihitung dengan mesin yang sama dengan planner pribadi, jadi tidak ada rumus kedua. Peta ini hanya untuk dilihat dan tidak pernah mengubah jadwal siapa pun.

![Apa yang dilihat kelompok](images/privasi.svg)

### Anggota (tab Anggota)

![Anggota kelompok](screenshots/26-kelompok-anggota.png)

Daftar anggota dengan peran (Pemilik atau Anggota) dan tingkat berbaginya. Dari sini anggota bisa mengundang teman, dan pemilik bisa membuat tautan undangan yang berlaku 7 hari dan bisa dicabut.

### Wrapped Bersama (tab Wrapped)

![Wrapped Bersama](screenshots/27-kelompok-wrapped.png)

- Pilih rentang 7, 30, atau 90 hari, atau tanggal bebas, lalu **Buat Wrapped**. Hasilnya disimpan sebagai snapshot, jadi semua anggota melihat angka yang sama.
- Isinya: waktu fokus bersama, hari terjaga, rangkaian terpanjang, sesi fokus, cicilan, hari terbaik, lencana, kontribusi per anggota, dan sebaran beban saat Wrapped dibuat.
- **Tidak bisa dibuat bila kontribusi pada rentang itu 0 jam**, dan server juga menolaknya. Snapshot lama yang kosong tidak ditampilkan dan tidak bisa dibagikan.
- Gambar story bisa diunduh atau dibagikan.

### Pengaturan kelompok (tab Pengaturan)

![Pengaturan kelompok](screenshots/28-kelompok-pengaturan.png)

Setiap anggota memilih tingkat berbagi Peta Beban: Privat (bawaan), Dasar, atau Rinci. Ada juga saklar **Bagikan progres otomatis**, yang bawaannya mati. Pemilik bisa mengubah nama dan deskripsi kelompok, dan setiap anggota bisa keluar dari kelompok.

---

## 4. Notifikasi

![Menu notifikasi](screenshots/29-notifikasi.png)

![Alur notifikasi](images/alur-notifikasi.svg)

Notifikasi bisa menumpuk dengan cepat di kelompok yang ramai, jadi lonceng di kanan atas menyediakan cara membersihkannya:

| Tindakan | Hasil |
| --- | --- |
| Klik notifikasi | Pindah ke tempat yang relevan (obrolan, tab Tugas, undangan). Tag membuka obrolan. |
| **Tandai semua dibaca** | Angka di lonceng hilang; notifikasi tetap ada. |
| **×** di satu baris | Menghapus notifikasi itu saja. |
| **Hapus yang sudah dibaca** | Menghapus semua yang sudah dibaca dan menyisakan yang belum. |
| **Hapus semua** | Meminta konfirmasi dulu ("Ya, hapus semua" / "Batal"), lalu menghapus semuanya. Tidak bisa dibatalkan. |
| **Atur notifikasi** | Membuka Pengaturan untuk mematikan jenis tertentu. |

Penghapusan langsung terlihat di layar, lalu dikonfirmasi server. Bila gagal, daftar dimuat ulang dan pesan kesalahan muncul. Database hanya mengizinkan seseorang menghapus notifikasinya sendiri.

---

## 5. Hal yang berlaku di semua halaman

- **Dua bahasa.** Indonesia (bawaan) dan Inggris, diganti lewat tombol EN/ID.
- **Mode gelap.** Lewat tombol bulan.
- **Gerak dikurangi.** Bila sistem operasi meminta gerak dikurangi, semua animasi GSAP langsung menampilkan keadaan akhir.
- **Data simulasi.** Akun demo selalu menampilkan pita kuning dan tombol **Reset data demo**.
- **Privasi.** Judul tugas, catatan, dan jadwal pribadi tidak pernah terlihat oleh anggota kelompok. Hal ini dijaga di database, bukan hanya di tampilan.
