# Progres CitiCho

## 6 Desember 2026 · PHASE 00

Milestone 00.1 disetujui Product Owner. Token tema terang, radius, spacing, Plus Jakarta Sans, bahasa dokumen, metadata, dan favicon sudah diterapkan. Halaman utama masih memakai konten starter sampai desain landing page ditinjau.

Palet direvisi mengikuti enam warna referensi MP076. Kontras teks primer terhadap latar halaman adalah 15,34:1, teks sekunder 7,42:1, dan batas kontrol 4,13:1. Kontras teks status Lega, Padat, dan Overload masing-masing 7,68:1, 12,17:1, dan 8,17:1.

Build produksi beserta pemeriksaan TypeScript berhasil dengan akses Google Fonts. ESLint untuk layout lulus. Pada build produksi di Edge, font Plus Jakarta Sans termuat, judul tab CitiCho dan bahasa dokumen Indonesia terdeteksi. Lebar konten sesuai viewport 360 dan 1280 px. Tombol Tab memindahkan fokus ke tautan dengan outline solid.

Audit awal mencatat 21 error dan 4 peringatan ESLint pada repository. Penanganannya masuk milestone 00.2 bersama strategi ikon dan formatting.

### 00.2 · Komponen dan tooling

Fondasi 00.1 tersimpan dalam commit `5c31729`. Untuk review 00.2, buka halaman utama dan gunakan Tab untuk meninjau kedua tombol starter. Keduanya memakai komponen Button NeoBrutalism. Tautan dokumentasi memakai ikon buku Phosphor.

Pembaruan ref pada komponen animasi dipindahkan ke fase setelah render. Prettier tersedia untuk file yang dipilih dan perintah typecheck menghasilkan tipe route sebelum memeriksa TypeScript. Milestone berikutnya setelah review adalah 00.3, rancangan model data dan kontrak API.

Verifikasi 00.2 mencakup build produksi, typecheck, dan pemeriksaan format halaman serta Button. Lint seluruh repository menghasilkan 0 error dan 3 peringatan penggunaan `<img>` pada BounceCards, CardNav, dan MagicBento. Pada Edge, kedua tautan tombol memiliki garis dan bayangan 2 px, dapat difokuskan dengan Tab, dan halaman muat pada viewport 360 serta 1280 px.

00.2 disetujui dengan revisi CTA. Varian secondary memakai First Colors of Spring dan teks Midnight Mirage dengan kontras 12,17:1. Saat hover, warna latarnya menjadi lebih terang.

### 00.3 · Model data dan kontrak API

Rancangan awal 00.3 disetujui setelah review alur pribadi: tambah tenggat, lihat cicilan hari ini, lalu sesuaikan rencana. Ruang bersama dan demo adalah alur opsional. Tiga contoh JSON pada dokumen API diperiksa untuk bentuk respons jadwal, pembatasan field di bawah ambang privasi, dan hasil agregasi 75% untuk lima kontributor.

Keputusan terbuka meliputi definisi kontributor per minggu, kapasitas lintas ruang, kalender kerja, dan atribusi sisa pekerjaan ketika kapasitas terlampaui. Implementasi algoritma dan pemilihan backend menunggu keputusan terkait. Milestone berikutnya setelah review adalah 00.4, verifikasi fondasi.

### 00.4 · Verifikasi fondasi

PHASE 00 disetujui. Build, pemeriksaan format, uji halaman produksi di Edge, dan pemeriksaan contoh kontrak lulus. ESLint melaporkan tiga peringatan gambar. Rincian dan batas cakupan tersedia pada [catatan pengujian](TESTING.md).

Milestone berikutnya adalah 01.1, navbar landing page berbasis komponen CardNav.
