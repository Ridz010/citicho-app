# Laporan lanjutan audit 001

Tanggal: 2026-12-11
Persetujuan: Product Owner meminta "Perbaiki semua", jadi nomor 1 sampai 20 dikerjakan.
Dial akhir: ENERGY 2 / RHYTHM 3 / MOTION 3.

## Revisi setelah klarifikasi Product Owner

Product Owner menjelaskan bahwa animasi pesawat dan efek React Bits sudah sesuai keinginannya. Yang dimaksud dengan "terlalu kosong" adalah kurangnya komponen dan animasi, bukan kelebihannya. Karena itu temuan 9, 10, dan 20 dibatalkan, temuan 8 dan 15 dikerjakan ulang:

| No | Status baru | Yang dilakukan |
| --- | --- | --- |
| 8 | Dikerjakan ulang | Kartu demo yang melebar dikembalikan. Isinya pratinjau Hari ini dari akun demo (tiga cicilan, jam fokus, catatan), scrim diturunkan dari 0,92 ke 0,3, dan panel ajakan berupa lembar kertas sehingga teks tidak duduk di atas gambar. |
| 9 | Dibatalkan | Pesawat kertas, parallax, efek masuk judul, kalimat yang menyala per kata, dan sel Manfaat dikembalikan. Ditambah: tenggat yang jatuh dan menumpuk di Masalah, serta pratinjau Fitur yang bergerak. Tujuan setiap gerak ditulis di README. |
| 10 | Dibatalkan | Pita moto dikembalikan, tombol jedanya tetap ada (R-39). |
| 15 | Dikerjakan ulang | Ruang kosong diisi komponen: lembar "Minggu ini" di kolom kanan Masalah dan pratinjau aplikasi di panggung demo. Padding section tetap dirapatkan. Tinggi desktop 7744 ke 6715 px. |
| 20 | Dibatalkan | Wordmark sel di footer dikembalikan, warnanya mengikuti tema. |

## Revisi kedua: stiker dan doodle

Product Owner meminta stiker kuning di atas judul dikembalikan. Ini bertabrakan dengan R-09 (temuan 13); sesuai R-37 keputusan pemilik dicatat: **stiker dipertahankan sebagai motif identitas**. Stiker menamai section untuk pembaca yang melompat lewat navigasi, dan kini dianimasikan sekali saat ditempel.

Ditambahkan pada putaran ini: komponen `SectionHeading` (stiker, SplitText, coretan spidol), doodle SVG di setiap section (jam, lingkaran, bulan, panah tangan, ikon langkah, tanda tanya) yang digambar dengan DrawSVG, tombol demo bermagnet (React Bits Magnet), dan SplitText di footer. Semua gerak sekali jalan dan berada di `motionQuery.full`.

Halaman Masuk/Daftar tetap satu kolom tanpa pratinjau penjadwal (temuan 12), dan efek masuknya dikembalikan.

## Perbaikan awal

## Per temuan

| No | Status | Yang dilakukan |
| --- | --- | --- |
| 1 | Selesai | Fitur menampilkan Jadwal Cicil, Tugas dari berkas (dengan roadmap), serta Sesi fokus dan statistik. Papan tugas dan konsultasi disebut di pengantar. Peta Beban dan Simulator dihapus. |
| 2 | Selesai | Kalimat "masih dibangun" dihapus dari Fitur dan FAQ. |
| 3 | Selesai | FAQ baru: untuk siapa, Lega/Padat/Overload, berkas yang dibaca dan tidak disimpan, cara perkiraan jam belajar dari rating, akun demo, cara masuk. Angka diambil dari kode (70%, 4 MB, jenis berkas). |
| 4 | Selesai | Dialog simulasi Peta Beban dihapus. Tombol di hero dan section Demo memanggil `signInAsDemo`, aksi yang sama dengan halaman Masuk. |
| 5 | Selesai | Petunjuk menu: "Jadwal, roadmap, sesi fokus" dan "Berkas, akun demo, perkiraan jam". |
| 6 | Selesai | Pil Masalah, chip Cara Kerja, dan kotak plus FAQ memakai `foreground`/`background`, jadi punya pelat di kedua tema. |
| 7 | Selesai | `citicho-logo-dark.svg` (logo yang sama, tulisan navy diganti putih kertas) lewat `BrandLogo` di landing, menu mobile, auth, dan sidebar; pelat putih dihapus. Ikon Manfaat memakai `currentColor`. Lembar kuning di belakang planner dihapus. Kartu pratinjau dan footer memakai `paper` di tema gelap. Kartu demo di auth tidak lagi kuning penuh. |
| 8 | Selesai | Grafik latar di pita demo dihapus bersama pitanya. |
| 9 | Selesai | Gerak landing tinggal: judul hero naik sekali, coretan spidol, penjadwal hero (Flip), benang Cara Kerja. Dilepas: pesawat kertas, parallax, efek masuk judul, kalimat yang menyala per kata, sel Manfaat dan heatmap yang muncul, wordmark yang bereaksi kursor. |
| 10 | Selesai | Pita teks berjalan dihapus. |
| 11 | Selesai | Baris tugas di planner diberi keterangan ("Belum dibagi: 6 jam, satu kotak 30 menit", lalu "Sudah dibagi ke hari kerja di bawah"). Kolom abu-abu diganti: hari tenggat berlabel "Kumpul", hari sesudahnya memudar. |
| 12 | Selesai | Auth tidak lagi memuat penjadwal hero. |
| 13 | Selesai | Semua stiker di atas judul section dihapus. |
| 14 | Selesai | Kotak di depan item nav dihapus; bagian aktif ditandai garis bawah hijau. |
| 15 | Selesai | Padding section 2,5 sampai 4,5 rem, hero tidak lagi setinggi layar, pita demo menjadi panel ringkas. Tinggi landing desktop 7744 ke 5358 px, mobile 375 px 8227 ke 6914 px. |
| 16 | Selesai | Paragraf pengantar berada tepat di bawah judul (`.section-intro`). Baris Fitur berselang kiri-kanan. |
| 17 | Selesai | Kalimat Masalah menjadi h2 berukuran 1,45 sampai 2,1 rem; judul langkah Cara Kerja 1,35 sampai 1,9 rem; judul fitur 1,4 sampai 2 rem. |
| 18 | Selesai | Pratinjau Peta Beban dan simulator dihapus, warna biru Overload tidak lagi tampil di landing. |
| 19 | Selesai | Auth satu kolom 28 rem di tengah. Lembar form adalah fokus; catatan demo bergaris putus-putus tanpa bayangan dan tombolnya outline. |
| 20 | Selesai | Wordmark titik di footer dihapus. |

File yang tidak dipakai lagi ikut dihapus: DemoDialog, DemoBackdrop, PaperPlaneFlight, PaperPlane, CellWordmark, model `flight` dan `wordmarkCells`, konten `demo`, wrapper ExpandingStage, MottoRibbon, InkReveal, ScrollEntrance, hook `useParallax`, dan komponen React Bits ScrollReveal, CurvedLoop, AnimatedContent, ScrollExpand. CardNav tetap dipakai.

## Delivery Gate

### Hard Gate

- R-02 PASS: pemindaian `—` di `features/landing`, `features/auth`, `components/BrandLogo.tsx`, `app/page.tsx` tidak menemukan apa pun.
- R-03 PASS: Edge headless 1280, 375, 320 px, kedua tema: overflow horizontal 0 di `/`, `/login`, `/signup`. Tombol dan tautan minimal 44 px.
- R-17, R-18, R-36 PASS: tidak ada statistik, testimoni, atau klaim. Pratinjau berlabel "Contoh data", planner "Data simulasi".
- R-23 PASS: logo gelap adalah logo yang sama dengan satu warna diganti, tidak ada aset baru.
- R-24 PASS: semua tautan nav dan footer menuju section yang ada (diuji klik).
- R-25 PASS: teks di pil dan panel demo memakai pasangan foreground/background (navy dan putih kertas). Label kecil memakai `muted-foreground` yang sudah dipakai di aplikasi.
- R-26, R-35 PASS: uji klik (Edge, build produksi):
  - Manfaat, Cara Kerja, Fitur, FAQ di navbar menggulir ke section masing-masing.
  - FAQ: dibuka dengan klik, ditutup dengan Enter. Tautan FAQ akun demo menuju `#demo`.
  - Tombol bahasa mengganti judul ke "Due Friday". Tombol tema mengganti `data-theme` ke dark, dan logo berganti ke versi gelap (satu logo terlihat).
  - Panah kiri pada penjadwal mengubah tenggat ke Kamis.
  - "Buat akun gratis" menuju `/signup`. "Lihat email dan kata sandinya" dan "Masuk / Daftar" menuju `/login`.
  - Footer "Akun demo" menuju `#demo`, "Kembali ke atas" menuju `#beranda`.
  - "Masuk dengan akun demo" (section Demo) dan "Coba akun demo" (hero) keduanya masuk ke `/dashboard`.
  - Menu mobile di kedua tema: terbuka, Escape menutupnya, tautan Fitur menuju `#fitur` dan menutup menu.
  - Login dengan form kosong memunculkan validasi. Tautan Daftar gratis dan Masuk saling berpindah, logo kembali ke beranda.
  - Error di console: tidak ada.
- R-27 PASS: tombol demo menampilkan teks "Membuka akun demo..." saat menunggu dan `FormAlert` bila gagal.
- R-32 PASS: semua kontrol native (`a`, `button`, `summary`, `input range`), fokus memakai outline global.
- R-33 PASS: semua perubahan ditulis langsung di source.
- R-34 PASS: tangkapan layar terang dan gelap di 1280 dan 375 px diperiksa; tidak ada pelat putih, teks melayang, atau blok kuning penuh di tema gelap.
- R-39 PASS: tidak ada gerak lebih dari 5 detik. Semua animasi GSAP memakai `motionQuery.full`; judul hero memakai `prefers-reduced-motion: no-preference`.
- R-40 PASS: logo memakai `next/image` dengan width dan height. Nilai Web Vitals tidak diukur.

### Purpose-Gate

- R-04 PASS: ikon baru hanya `PiFilePdfBold` (berkas soal) dan `PiCheckBold` (langkah selesai).
- R-09 PASS (keputusan pemilik): stiker judul dikembalikan atas permintaan Product Owner dan dicatat sebagai motif; tanpa kapital berjarak lebar, tanpa glow. Tag "Akun demo" di auth tetap karena menamai kartunya.
- R-12 PASS: bayangan padat hanya pada lembar fokus (planner, form auth, kartu pratinjau).
- R-19 PASS: alasan setiap gerak ditulis di README (tabel Panduan animasi) dan komentar komponen. Doodle dan magnet ikut tercatat.
- R-22 PASS: doodle digambar khusus untuk isi section (jam untuk tenggat, bulan untuk malam terakhir, ikon per langkah), bukan ilustrasi generik.

### Liveliness

- Dial dinyatakan (ENERGY 2 / RHYTHM 3 / MOTION 3) dan diikuti.
- Fokus per layar: penjadwal hero, lembar jadwal Manfaat, benang Cara Kerja, panel demo terbalik, lembar form auth.
- Satu aksen kuning: CTA, bendera Tenggat, footer terang.
- Motif identitas: sel 30 menit (planner, sesi, pratinjau).

### Craftsmanship

- C-2, C-3, C-5 PASS: tidak ada section atau kontrol yang menjual fitur yang belum ada.
- R-05 PASS: tidak ada pola template; ritme berganti per section.
- R-15, R-16 PASS: CTA spesifik ("Coba akun demo", "Buat akun gratis", "Masuk dengan akun demo"), tanpa buzzword.
- R-29 PASS: navy, hijau, putih kertas, satu aksen kuning.

## Pemeriksaan lain

- `npx vitest run`: 70 lulus.
- `npx tsc --noEmit`: lulus.
- `npx eslint .`: 0 error, 1 peringatan `<img>` di CardNav yang sudah ada sebelumnya.
- `next build`: lulus.
