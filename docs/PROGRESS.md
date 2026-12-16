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

## PHASE 01 · Landing page

### 01.1 · Navbar awal

Navbar memakai CardNav lokal, logo CitiCho, dan CTA Masuk / Daftar berwarna First Colors of Spring. Logo kembali ke Beranda. Menu membuka tiga kartu untuk Cara Kerja, Fitur, dan FAQ. Setiap pilihan mengarah ke ringkasan singkat yang juga dapat dibuka lewat URL dengan fragmen. CTA membuka keterangan ketersediaan akun selama fase pratinjau.

Konten navigasi tersimpan di `features/landing/navigation.ts`, sedangkan integrasi dan gaya khusus landing berada di direktori yang sama. Milestone menunggu review visual sebelum 01.2, Hero Section.

Build produksi dan TypeScript lulus. Pada Edge di lebar 360 dan 1280 px, menu terbuka, Escape menutup panel dan mengembalikan fokus, empat tujuan navigasi menampilkan ringkasan yang sesuai, dan logo kembali ke Beranda. Tidak ada overflow horizontal pada kedua ukuran. Lint menghasilkan 0 error dan tiga peringatan gambar yang tercatat sejak PHASE 00.

Navbar kini memuat menu Manfaat dari Product Owner, tombol tema terang/gelap, serta pilihan bahasa Indonesia/Inggris. Pergantian bahasa mempertahankan tujuan navigasi aktif.

### 01.2 · Hero untuk review

Hero memperkenalkan jadwal cicil pribadi, tautan akses akun, dan pratinjau peta beban empat minggu berlabel Data simulasi. CTA Coba Ruang Demo membuka simulasi kapasitas pribadi tanpa login. Saat kapasitas digeser, status dihitung dari jam contoh setiap minggu. Demo ruang bersama tetap dijadwalkan pada fase aplikasi.

Build produksi dan TypeScript lulus. Edge menguji menu dan tujuan navigasi termasuk Manfaat pada 360 dan 1280 px, pergantian tema dan bahasa dua arah, pemulihan preferensi setelah reload, dan simulasi kapasitas melalui keyboard. Lint repository masih menemukan penulisan ref saat render pada ShapeGrid lokal serta tiga peringatan gambar.

Revisi hero memakai ShapeGrid, TechText, dan Crosshair lokal. Peta beban kini berupa lembar mingguan dengan tanggal, status, dan jam. Jalur pesawat kertas SVG menghubungkan hero ke ringkasan Manfaat yang tersedia langsung saat halaman digulir. Verifikasi Edge mencakup scroll maju/mundur, reduced motion, demo kapasitas, kedua bahasa dan tema, serta navigasi pada 360 dan 1280 px. Build dan TypeScript lulus. Perbaikan sinkronisasi ref ShapeGrid membuat lint repository lulus dengan tiga peringatan gambar yang sudah tercatat.

### 01.3 · Manfaat untuk review

Hero menggunakan ShapeGrid kotak dan AnimatedContent untuk urutan masuk judul, aksi, dan lembar mingguan. Tujuan jalur pesawat kini memuat MagicBento dengan tiga ilustrasi SVG: kalender cicilan, penunjuk kapasitas, dan catatan yang berpindah tanggal. Pengguna dengan preferensi reduced motion memperoleh ilustrasi statis.

Build produksi dan TypeScript lulus. Di Edge, ketiga kartu terlihat tanpa teks terpotong pada lebar 360, 768, dan 1280 px. Tema gelap, teks bahasa Inggris, alur demo, serta reduced motion juga diperiksa. ESLint mencatat 0 error dan tiga peringatan gambar yang sudah ada. Perubahan menunggu review sebelum commit.

Revisi visual memakai Archivo Black untuk judul, garis spidol SVG, dan Shuffle pada kata terakhir hero. Copy hero dan Manfaat mengikuti satu contoh laporan yang dikumpulkan Jumat, dengan tiga sesi dua jam pada kalender. Pratinjau desktop dan mobile diperiksa di Edge. Build produksi lulus dan ESLint mencatat 0 error serta tiga peringatan gambar.

### 01.4 · Desain ulang landing page

Landing page disusun ulang di branch `feat/landing-redesign` dengan urutan Navbar, Hero, Masalah, Manfaat, Cara Kerja, Fitur, Demo, FAQ, dan Footer. Latar halaman menjadi putih dan Praxeti White pindah ke token `paper`. Interaksi utama ada di hero: pengunjung menggeser tenggat dan melihat tugas enam jam terbagi ke hari sebelumnya. Footer menutup halaman dengan wordmark dari sel yang terisi di sekitar kursor atau jari.

Komponen React Bits yang tidak dipakai lagi dihapus bersama dependensinya: matter-js, lucide-react, dan paket Hugeicons. Tiga komponen yang tersisa (CardNav, ScrollReveal, CurvedLoop) dipakai lewat wrapper di `components/ui/`. Alasan desain dicatat di [catatan keputusan desain](DESIGN_DECISIONS.md).

Pemeriksaan:

- `npm run typecheck` dan `npm run build` lulus. ESLint: 0 error, satu peringatan `<img>` di CardNav.
- Edge headless pada lebar 1280, 768, 375, dan 320 px, tema terang dan gelap, bahasa Indonesia dan Inggris: tidak ada overflow horizontal, semua tautan fragmen punya tujuan, semua kontrol punya nama aksesibel, urutan heading tidak melompat, dan tidak ada em dash.
- Klik satu per satu: empat tautan navbar, tombol tema dan bahasa, menu mobile (buka, pilih Fitur, tertutup), dialog demo (terbuka, fokus di dalam, Escape menutup), tautan Lihat cara kerjanya, penjadwal dengan tombol panah, jeda dan putar pita moto, CTA demo, enam pertanyaan FAQ, CTA Masuk / Daftar ke jawaban akun, dan enam tautan footer. Semua bekerja tanpa error di console.
- Reduced motion: rencana cicilan langsung terbagi, pita moto diam tanpa tombol jeda, wordmark footer tidak bereaksi, dan tidak ada konten yang tertahan tersembunyi.
- JavaScript yang dimuat pertama di `/`: 820 KB mentah, 266 KB gzip, termasuk React DOM sekitar 71 KB gzip dan GSAP beserta kode halaman sekitar 93 KB gzip. CSS: 54 KB mentah, 12 KB gzip. Ukuran sebelum desain ulang tidak diukur.

### 01.5 · Gerak yang lebih hidup

Setelah review, landing page mendapat gerak tambahan tanpa dependensi baru:
- AnimatedContent (lewat `ScrollEntrance`) untuk efek masuk.
- Parallax pada lapisan dekoratif.
- Pesawat kertas yang terbang dari hero ke Manfaat dengan MotionPathPlugin.
- ScrollExpand (lewat `ExpandingStage`) yang melebarkan kartu demo menjadi ruang penuh.

Judul hero naik dengan animasi CSS agar tidak menunggu JavaScript.

Pemeriksaan:

- `npm run typecheck` dan `npm run build` lulus. ESLint: 0 error, satu peringatan `<img>` di CardNav.
- Edge headless pada 16 kombinasi lebar (1280, 768, 375, 320 px), tema, dan bahasa: tidak ada overflow, tidak ada konten yang tertinggal tersembunyi setelah halaman di-scroll habis, semua tautan dan kontrol lulus seperti pada 01.4.
- Pesawat mendarat tepat di titik `land` pada 1280 dan 375 px, dan sel sesi muncul saat itu juga.
- Kartu demo melebar dari kartu miring ke layar penuh. Overlay tidak bisa diklik sebelum terlihat, fokus keyboard pada CTA menggulir ke panel penuh, dan CTA membuka dialog demo.
- Reduced motion: pesawat diam di tempat mendarat, jejak tersembunyi, judul hero tanpa animasi, panel demo langsung penuh, dan tidak ada konten tersembunyi.
- JavaScript yang dimuat pertama di `/`: 277 KB gzip (sebelumnya 266 KB). CSS: 12,6 KB gzip (sebelumnya 11,8 KB).

## 10 Desember 2026 · PHASE 02 sampai 04

Fase autentikasi, kerangka aplikasi, dan ruang pribadi dikerjakan dalam satu putaran karena ketiganya saling bergantung. Supabase dipilih sebagai backend (bagian penyimpanan dan otorisasi dari PHASE 06), dan asisten memakai GPT-4o mini lewat OpenRouter. Ruang kolektif (PHASE 05) belum dikerjakan.

Yang tersedia:

- Masuk, daftar dengan konfirmasi email, keluar, dan akun demo bersama yang bisa dipakai satu klik. Data demo bisa direset dari strip kuning di dashboard.
- Dashboard dengan empat halaman: Hari ini, Tenggat, Jadwal Cicil, dan Pengaturan. Tenggat bisa ditambah, diubah, dihapus dengan opsi urungkan, dan dicicil per 30 menit.
- Jadwal dibagi dari tenggat terdekat ke hari kerja sebelum tanggalnya. Waktu luang bisa diubah khusus untuk satu minggu.
- Asisten mengisi formulir tenggat dari satu kalimat dan membaca rencana untuk memberi paling banyak tiga langkah. Asisten tidak pernah menyimpan apa pun sendiri, dan pemakaiannya dibatasi 20 permintaan per jam per akun.

Struktur kode, keamanan, dan skema basis data dijelaskan di [arsitektur](ARCHITECTURE.md), [basis data](DATABASE.md), dan [kontrak Server Action](API.md).

Pemeriksaan:

- `npm test` (29 uji unit untuk penjadwalan, validasi, dan normalisasi jawaban asisten), `npm run typecheck`, dan `npm run build` lulus. ESLint: 0 error, satu peringatan `<img>` di CardNav.
- Edge headless dengan basis data Supabase yang sudah dimigrasi: 20 langkah klik dari masuk demo sampai keluar lulus tanpa error di console. Rinciannya ada di [catatan pengujian](TESTING.md).
- Uji ini menemukan dan memperbaiki dua masalah: formulir tenggat baru di halaman dan di panel samping memakai `id` yang sama sehingga label menunjuk ke input yang salah, dan tombol tutup panel bernama sama dengan tombol Batal. Catatan "Perlu dicek" dari asisten juga dipersempit agar hanya menjelaskan cara kalimat ditafsirkan.

## 11 Desember 2026 · Revisi dashboard, tahap 1

Product Owner meninjau PHASE 02 sampai 04 dan meminta revisi dalam tiga tahap: fitur dashboard dahulu, lalu wellbeing, statistik, konsultasi, dan panduan, terakhir tampilan landing, autentikasi, dan mode gelap. Ini catatan tahap 1.

**Asisten gagal dipanggil.** Penyebabnya bukan kode: OpenRouter menjawab 402 karena kredit akun habis, sementara UI menampilkannya sebagai "tidak bisa dihubungi". Product Owner memilih model gratis untuk sementara. Model kini diatur lewat `OPENROUTER_MODEL` (bawaan `nvidia/nemotron-3.5-super-vl:free`) dengan cadangan otomatis. Reasoning dimatikan karena model reasoning menghabiskan seluruh jatah token sebelum menjawab. Kuota habis dan model sibuk punya pesan sendiri, dan penyebab teknis dicatat di log server.

Yang ditambahkan:

- Tugas punya tingkat kesulitan (1 sampai 5) dan catatan. Asisten mengusulkan keduanya dari satu kalimat.
- Jadwal mengurutkan tugas menurut tenggat, lalu kesulitan, dan tetap tidak pernah melebihi jam luang.
- Label prioritas dengan alasannya ("tenggat 2 hari lagi, tugasnya sulit").
- Skor beban 0 sampai 100+ per hari dan per minggu, dengan tugas sulit dihitung lebih berat.
- Halaman Tugas berbentuk papan Kanban (Belum mulai, Dikerjakan, Selesai) atau daftar. Kartu dipindah dengan tombol atau diseret; progres memindahkan kartu otomatis.
- Jadwal bisa dilihat sebagai kalender minggu atau daftar.
- Riwayat progres disimpan per cicilan sebagai dasar statistik dan kebiasaan di tahap 2.
- Untuk orang awam: panduan tiga langkah di halaman Hari ini sampai ketiganya selesai, istilah "tenggat" untuk benda diganti "tugas", dan formulir bertanya "Butuh berapa jam sampai selesai?".

Perbaikan lain: error `Date.now()` saat prerender dari pemeriksaan token Supabase (sekarang ditandai `await io()`), strip Data simulasi yang terjepit satu kata per baris di 375 px, dan kolom kiri Hari ini yang kosong panjang.

Pemeriksaan: `npm test` 42 lulus, typecheck, lint (0 error), dan build lulus. Uji browser dengan migrasi kedua tercatat di [catatan pengujian](TESTING.md).

## 11 Desember 2026 · Revisi dashboard, tahap 2

Product Owner menambahkan empat permintaan sebelum tahap 2: tugas bisa dimasukkan dari file dan dinilai kesulitannya oleh AI, fitur yang membantu menyelesaikan pekerjaan (bukan hanya melihatnya), beberapa tugas sekaligus dengan tenggat masing-masing, dan roadmap pengerjaan dari AI. Keempatnya dikerjakan bersama tahap 2.

Yang ditambahkan:

- **Beberapa tugas atau file.** Panel Tambah tugas punya dua cara: Satu tugas, atau Beberapa tugas atau file. Daftar teks atau file (PDF, Word, teks, foto) menjadi baris tinjauan, satu per tugas, masing-masing dengan tenggat, jam, kesulitan, dan alasan kesulitannya. Baris bisa diubah, dihapus, atau ditambah manual, lalu disimpan sekaligus. File tidak disimpan.
- **Roadmap.** Tombol Roadmap di setiap kartu tugas. Asisten memecah tugas jadi langkah kecil seukuran sisa jam; tanggal tiap langkah diambil dari jadwal cicilan. Langkah berikutnya tampil di kartu, di Hari ini, dan di sesi fokus.
- **Sesi fokus** (efisiensi kerja). Tombol Mulai fokus di setiap cicilan hari ini: timer kerja dan jeda terjadwal, jeda panjang tiap empat sesi, hitung mundur di judul tab, lalu rating seberapa berat sesinya. Panjang sesi dan jeda diatur di Pengaturan.
- **Belajar dari kebiasaan.** Rating sesi mengubah bobot kesulitan di skor beban setelah 3 rating per tingkat.
- **Catatan untukmu** di Hari ini: peringatan beban berlebih dengan satu tindakan, dan rencana jeda hari ini.
- **Statistik mingguan**: jam kerja, cicilan, tugas selesai, rasa berat rata-rata, grafik per hari, dan tabel bobot pribadi.
- **Tanya asisten**: konsultasi yang membaca tugas, skor beban, roadmap, dan kebiasaan, tersimpan sampai dihapus.
- **Panduan**: alur pemakaian dan semua aturan di balik angka, dengan tautan ke halaman terkait.

Migrasi ketiga `20261212000000_roadmap_focus_and_assistant.sql` sudah dijalankan Product Owner dan diverifikasi.

Pemeriksaan: `npm test` 70 lulus, typecheck, lint (0 error), build lulus. Uji browser tercatat di [catatan pengujian](TESTING.md).

## 11 Desember 2026 · Tahap 3: landing, auth, dan mode gelap

Audit antislop 001 (`anti-slop/audit-001-2026-12-11.md`) mencatat 20 temuan di landing, halaman Masuk/Daftar, dan tema gelap. Product Owner menyetujui semuanya. Rincian per nomor ada di laporan lanjutan `anti-slop/audit-001-2026-12-11-followup.md`.

Ringkasnya:

- Isi landing hanya menyebut fitur yang sudah ada. Peta Beban, Simulator Tanggal, dan "aplikasi masih dibangun" dihapus dari Fitur, FAQ, Demo, dan navigasi.
- Tombol demo di hero dan section Demo masuk langsung ke akun demo asli.
- Gerak landing (pesawat kertas, efek React Bits, parallax, pita moto, kartu demo yang melebar, wordmark footer) sempat dipangkas, lalu dikembalikan setelah Product Owner menjelaskan bahwa yang diminta adalah mengisi halaman, bukan mengurangi gerak.
- Komponen dan animasi baru: lembar "Minggu ini" di Masalah dengan tenggat yang jatuh dan menumpuk, pratinjau Fitur yang bergerak, dan pratinjau Hari ini di dalam kartu demo.
- Jarak antarsection dirapatkan. Tinggi halaman desktop turun dari 7744 px ke 6715 px dengan isi yang lebih banyak.
- Tema gelap: logo versi gelap, pil dan chip memakai token tema, kartu pratinjau dan footer tidak lagi menjadi blok terang.
- Masuk/Daftar menjadi satu kolom tanpa pratinjau penjadwal.

Pemeriksaan: `npm test` 70 lulus, typecheck, lint (0 error), build lulus. Uji klik tercatat di laporan lanjutan.

### Lanjutan: stiker, doodle, dan GSAP

- Stiker kuning di atas judul dikembalikan atas permintaan Product Owner, lewat komponen `SectionHeading` (stiker ditempel, judul naik per kata dengan SplitText, coretan spidol tergambar).
- Doodle SVG baru: jam weker di hero, lingkaran dan bulan di lembar Masalah, panah tangan di Manfaat dan Fitur, ikon langkah di Cara Kerja, tanda tanya di FAQ. Semua digambar dengan DrawSVG.
- Komponen React Bits Magnet dipasang pada tombol "Coba akun demo".
- Kalimat penutup footer dan petunjuk hero ikut dianimasikan.

Pemeriksaan: `npm test` 70 lulus, typecheck, lint (0 error), build lulus, tanpa overflow di 1280/375/320 px pada kedua tema.

## 11 Desember 2026 · Masukan uji teman: fokus, kebiasaan, dan landing

Product Owner menguji aplikasi ke beberapa teman yang masih awam dan membawa lima masukan.

- **Halaman fokus per tugas** (`/dashboard/deadlines/[id]`). Judul tugas di papan, daftar, dan Hari ini membuka halaman yang berisi: ruang fokus dengan pilihan lama sesi (cicilan hari ini ditandai), timer yang bisa dibuat layar penuh, langkah roadmap berikutnya, rencana cicilan tugas itu, catatan, dan riwayat pengerjaannya. Ubah, tandai selesai, dan hapus (dengan urungkan) tersedia di halaman yang sama.
- **Streak dan Wrapped.** Streak menghitung hari beruntun dengan cicilan. Hari libur di Pengaturan tidak memutusnya, hari ini baru dihitung terlewat setelah lewat, dan hanya hari kerja yang terlewat yang mengulang dari nol. Kartu streak (kalender empat minggu, lencana 3 sampai 50 hari) ada di Hari ini, Statistik, dan Wrapped. Halaman Wrapped merekap 7 atau 28 hari terakhir sebagai tujuh kartu bergaya story: jam yang dicicil dibanding periode sebelumnya, ritme harian, tugas yang paling ditekuni, tugas selesai tepat waktu, rasa berat sesi, dan gaya belajar. Ringkasannya bisa disalin. Riwayat progres kini ikut membaca `deadline_id` (kolom yang sudah ada, tanpa migrasi).
- **Bug CTA landing.** Pengunjung yang sudah masuk kini melihat "Buka Dashboard" di navbar dan "Lanjut ke Dashboard" di hero, section Demo, dan kartu penutup. Sesi dibaca per permintaan di balik `<Suspense>`, sehingga `/` menjadi Partial Prerender.
- **Tambah tugas untuk orang awam.** Dua mode lama ("Satu tugas", "Beberapa tugas atau file") diganti tiga kartu yang menjelaskan kapan dipakai: Isi sendiri, Ceritakan ke asisten, Dari file atau daftar. Langkah di dalamnya bernomor. Mode file menampilkan satu sumber pada satu waktu (unggah file atau tempel teks) dan menegaskan bahwa file tidak dilampirkan ke tugas. Kolom nama tugas memberi petunjuk bahwa file soal diunggah lewat cara ketiga.
- **Landing lebih ramai.** Stiker SVG baru (`components/ui/Stickers.tsx`: sparkle, starburst, bohlam, hati, senyum, coretan, panah melengkung) ditempel di tepi setiap section. Stiker muncul saat di-scroll, mengambang pelan, bergoyang saat disentuh kursor, dan bisa ditarik lalu memantul kembali (GSAP Draggable, hanya untuk pointer halus). Latar halaman mendapat lingkaran pensil samar yang berputar mengikuti scroll, dan kartu penutup gelap berstiker ditambahkan sebelum footer.

Perbaikan selama pengujian: route dinamis baru membuat `usePathname()` di sidebar dan header perlu dibungkus `<Suspense>` (aturan Cache Components); breadcrumb kini menulis "Tugas" di halaman fokus; autoplay Wrapped berhenti untuk reduced motion; section Cara Kerja diberi `position: relative` agar stikernya tidak menempel ke navbar.

Pemeriksaan: `npm test` 77 lulus (termasuk uji streak dan Wrapped), typecheck, lint (0 error, satu peringatan `<img>` lama), dan build lulus. Edge headless lewat DevTools Protocol dengan akun demo: label CTA setelah masuk, tiga mode Tambah tugas, halaman fokus dan timer, id tugas yang tidak ada, Wrapped dengan dan tanpa reduced motion, tema gelap, serta tidak ada overflow horizontal di 1280, 375, dan 320 px. Tidak ada error di console. Tidak ada data akun demo yang diubah selama uji.

### Lanjutan: baca tanpa AI, rel samping landing, dan Tailwind

- **Error di halaman fokus.** `WorkerExitError ... code 3221225794` (Windows `STATUS_DLL_INIT_FAILED`) berasal dari server dev lama yang tertinggal di mesin saat build dijalankan di folder yang sama, bukan dari kode. Setelah proses itu dihentikan, halaman yang sama terbuka normal tanpa perubahan kode.
- **Baca dokumen tanpa AI.** Saat asisten tidak bisa dipakai (kuota habis, batas per jam, model sibuk atau mati), "Dari file atau daftar" membaca sendiri: dokumen lewat ekstraksi teks di server (`extractTaskFileText`), foto lewat OCR `tesseract.js` di browser (bahasa Indonesia dan Inggris, diunduh sekali dari CDN, foto tidak dikirim ke server), lalu teksnya dipecah oleh pembaca berbasis aturan (`features/assistant/local-drafts.ts`). Pembaca ini mengenali butir bernomor, tanggal (20 Desember, 20/12, 2026-12-20, "tanggal 20", "Jumat depan", besok, lusa), jam dan menit, serta tingkat kesulitan dari kata kunci. Tombol "Baca tanpa AI" juga bisa dipilih langsung. Kalimat tunggal di "Ceritakan ke asisten" ikut jatuh ke pembaca yang sama. Setiap baris hasil bacaan lokal diberi catatan agar diperiksa.
- **Rel samping landing** (layar ≥ 1480 px). Kiri: penggaris dengan pensil yang memanjang mengikuti scroll dan tautan ke tujuh section (section aktif ditandai). Kanan: catatan tempel berisi satu fakta produk per section, kisi "Jadwal cicil" 4×7 yang terisi sambil menggulir, dan stiker. Keduanya menghilang saat footer terlihat.
- **Perbaikan GSAP.** ScrollTrigger dengan `trigger: document.documentElement` tidak pernah memperbarui progres, sehingga lingkaran latar tidak berputar. Diganti `start: 0, end: "max"`.
- **Tailwind dan kualitas kode.** UI baru ditulis dengan utilitas Tailwind; kartu penutup, pilihan cara tambah tugas, judul langkah, dan baris tinjauan dipindah dari CSS kustom ke Tailwind. `BatchComposer` dipecah menjadi `DraftRow` dan hook `useTaskReader`. Logika pindah status dan hapus tugas (dengan urungkan) yang tadinya tersalin di papan/daftar dan halaman fokus kini satu hook bersama (`useTaskActions.ts`), sehingga halaman fokus juga mendapat tombol urungkan saat memindah status.

Pemeriksaan: `npm test` 98 lulus (21 uji baru untuk pembaca lokal), typecheck, lint (0 error, satu peringatan `<img>` lama), dan build lulus. Edge headless: foto daftar tugas dibaca lewat OCR menjadi tiga baris dengan tenggat dan jam yang benar; rel samping di 1536 px (dan di 1400 px sebelum batas tampilnya dinaikkan ke 1480 px) tidak menutupi konten, mengikuti section aktif, dan tampil benar di tema gelap; rel tersembunyi di 1280 px; tidak ada overflow horizontal dan tidak ada error di console.

### Lanjutan: Wrapped bisa dibagikan, CSS kebiasaan pindah ke Tailwind

- **Bagikan Wrapped.** Panel baru di halaman Wrapped membuat kartu rekap 1080 × 1920 (format story WhatsApp dan Instagram) dengan canvas di perangkat pengguna (`wrapped-image.ts`). Isinya hanya angka ringkas: jam yang dicicil dan trennya, batang per hari, hari aktif, tugas selesai, streak terpanjang, dan gaya belajar. Nama tugas tidak ikut. Tombol yang tersedia: Bagikan gambar (Web Share API, membuka daftar aplikasi di HP; hanya muncul bila browser bisa membagikan file), Unduh gambar, WhatsApp, Telegram, dan X (pesan singkat plus tautan CitiCho), serta Salin teks.
- **`progress.css` dihapus.** Streak, halaman fokus (pilihan durasi, mode layar penuh, rencana cicilan, riwayat), link judul tugas, dan kartu story Wrapped kini memakai utilitas Tailwind. Selector animasi GSAP memakai atribut `data-*`, bukan nama class.
- **Kualitas kode.** `WrappedView` dipecah menjadi kerangka halaman, `WrappedStory` (kartu dan carousel), dan `WrappedShare`. Kalimat tren jam dipakai bersama oleh kartu story dan gambar (`wrappedTrend`).

Pemeriksaan: `npm test` 98 lulus, typecheck, lint (0 error, satu peringatan `<img>` lama). Edge headless dengan akun demo: gambar 7 dan 28 hari tergambar utuh, keenam tombol bagikan muncul, panel tidak melebar keluar kolom, tidak ada overflow di 375 px, halaman fokus dan streak tampil benar di tema gelap, tanpa error di console.

## 13 Desember 2026 · Streak bersama dan Senggol Teman (digantikan 14 Desember)

Masukan dosen pembimbing: streak pribadi diberi pasangan sosial untuk mahasiswa yang bekerja berkelompok. Yang dibangun:

- **Streak bersama**: buat kelompok, undang 1 sampai 4 teman, terima atau tolak undangan masuk. Hari kelompok terjaga saat setiap anggota mencicil paling tidak 30 menit (dari `progress_logs`) atau sedang libur. Status Terjaga, Berisiko (dengan sisa waktu hari ini), Libur, Terputus, dan Baru mulai. Penyelamat streak, riwayat rangkaian, lencana bersama, kalender 14 hari, dan aktivitas tiga hari terakhir.
- **Senggol Teman**: hanya untuk anggota yang belum mencicil, satu per teman per hari, tiga per hari. Enam kalimat motivasi, riwayat tujuh hari, dan senggolan balik dari teman yang muncul di Hari ini.
- **Penempatan**: kartu di Hari ini, menu Streak bersama dengan halaman detail per kelompok. Statistik dan streak pribadi tidak berubah.
- **Data**: migrasi `20261213000000_social_streak.sql` (lima tabel, RLS pemilik). Teman dan perilakunya disimulasikan dengan aturan tetap karena akun belum bisa saling terhubung; keterbatasannya dicatat di arsitektur. Reset demo mengisi lima teman, satu kelompok yang berjalan sejak tiga hari lalu, satu undangan, dan senggolan kemarin.

Pemeriksaan: `npm test` 114 uji lulus (16 uji baru untuk aturan kelompok, simulasi, senggolan, tampilan, dan seed demo, termasuk uji bahwa streak pribadi tidak berubah). `npm run typecheck`, ESLint pada file yang diubah, dan `npm run build` lulus. Pemeriksaan visual di browser menunggu migrasi dijalankan di Supabase.

## 14 Desember 2026 · Tugas Kelompok: tiga cara menambah dan mengubah

- **Tiga cara menambah**, seperti tugas pribadi: isi sendiri, satu kalimat, atau file/teks soal (PDF, Word, teks, foto). Asisten memetakan materi menjadi satu tugas kelompok dengan bagian-bagiannya sesuai jumlah anggota (`assistant-actions.ts`, `domain/group-task-draft.ts`), lalu mengisi formulir yang sama untuk diperiksa. Tanpa AI (dipilih atau saat kuota habis) teks dibaca di perangkat, dokumen lewat ekstraksi teks dan foto lewat OCR; `readSourceText()` dipisahkan dari `useTaskReader` agar dipakai bersama.
- **Mengubah**: migrasi `20261214130000_group_task_edits.sql`. Nama, catatan, deadline, dan kesulitan tugas, serta nama dan jam bagian yang belum diambil, oleh pembuat atau pemilik. Planner pemegang tidak ikut berubah; pemegang diberi notifikasi, melihat perbedaannya di tab Tugas, dan menekan Samakan di planner-ku bila mau.

Pemeriksaan: `npm test` lulus (uji draf asisten, pembaca tanpa AI, skema ubah, dan deteksi salinan tertinggal), typecheck, ESLint, dan `npm run build` lulus. Keenam migrasi dijalankan di Postgres 18 lokal, lalu `collaboration.sql` dan `group-tasks.sql` (kini dengan bagian ubah dan samakan) lulus. Belum diperiksa: tampilan di browser dan jawaban model sungguhan untuk prompt kelompok.

## 14 Desember 2026 · Tugas Kelompok

Tugas bersama yang dipecah menjadi bagian, di tab baru **Tugas** pada halaman kelompok.

- Migrasi `20261214120000_group_tasks.sql`: `group_tasks` dan `group_task_parts` dengan RLS, fungsi buat, tambah dan hapus bagian, ambil, dan lepas; trigger sinkronisasi progres dari tugas pribadi, pembukaan ulang bagian, dan pesan sistem; notifikasi `group_task` dengan preferensinya sendiri.
- Mengambil bagian membuat satu tugas di planner pengambil (estimasi bagian, deadline dan kesulitan tugas), sehingga penjadwalan, Skor Beban, dan Cicilan 30 Menit memakai mesin yang sudah ada. Tidak ada yang menulis ke planner orang lain.
- Tab Tugas: daftar tugas dengan progres, bagian dengan pemegang dan status, konfirmasi Ambil yang menyebut dampaknya ke planner, Lepas (simpan atau hapus salinan), Bebaskan untuk pemilik, tambah dan hapus bagian, hapus tugas, Pembagian kerja per anggota. Ringkasan kelompok mendapat kartu Tugas, obrolan menampilkan kejadian tugas, lonceng membuka tab Tugas.
- Dunia demo: "Laporan akhir Basis Data" dengan satu bagian selesai (Alya), satu dipegang Raka (masuk planner Raka), dua terbuka.

Pemeriksaan: `npm test` 127 uji lulus (13 uji Tugas Kelompok), typecheck, ESLint, dan `npm run build` lulus. Kelima migrasi dijalankan pada Postgres 18 lokal sekali pakai, lalu `collaboration.sql` dan [`group-tasks.sql`](../supabase/tests/README.md) lulus. Belum diperiksa: tampilan di browser dan migrasi di proyek Supabase.

## 14 Desember 2026 · Kolaborasi antar akun sungguhan

Menggantikan versi teman simulasi tanggal 13 Desember (migrasi `20261213000000_social_streak.sql` dan modul simulasinya dihapus; migrasi baru menghapus tabelnya bila pernah dijalankan).

- **Akun dan akun demo**: username saat daftar (dan di Pengaturan), `?next=` bertahan melewati Masuk dan Daftar sehingga tautan undangan bisa dipakai pengguna baru. Tiga akun demo sungguhan (Alya, Raka, Nadia) yang saling berteman, dengan kapasitas berbeda.
- **Teman dan kelompok**: cari username, kirim, terima, tolak, batalkan, dan hapus pertemanan. Buat kelompok, peran Pemilik dan Anggota, undang teman, tautan undangan (hash token, 7 hari, bisa dicabut), keluarkan anggota, keluar, hapus kelompok.
- **Streak kelompok**: dari `progress_logs` setiap anggota lewat fungsi yang memeriksa keanggotaan; tiap anggota dinilai sendiri. Penyelamat, kalender, lencana, riwayat, dan penanda hari lengkap di database.
- **Senggol Teman dan notifikasi**: batas di database (kunci unik dan trigger), riwayat, lonceng realtime, preferensi per jenis, obrolan digabung per kelompok.
- **Obrolan**: realtime, balasan, reaksi, pengumuman pemilik, pesan sistem, kartu progres manual dan otomatis (bawaan mati, tanpa nama tugas).
- **Peta Beban**: Workload Engine diekstrak ke `runWorkloadEngine()` dan dipakai planner serta kelompok. Tingkat berbagi Privat, Dasar, Rinci; sebaran per minggu dengan nama per status; wawasan overload dan ketimpangan.
- **Wrapped Bersama**: rentang bebas (maks. 92 hari), snapshot di database, story dan gambar yang bisa diunduh atau dibagikan; menit anggota privat tidak masuk total.

Pemeriksaan: `npm test` 114 uji lulus (16 uji aturan sosial, termasuk streak pribadi tidak berubah dan privasi Wrapped), `npm run typecheck`, ESLint, dan `npm run build` lulus. Migrasi dijalankan pada Postgres 18 lokal sekali pakai bersama tiga migrasi sebelumnya, lalu [`supabase/tests/collaboration.sql`](../supabase/tests/README.md) memeriksa alur tiga akun sampai `ALL CHECKS PASSED`. Belum diperiksa: tampilan di browser, Realtime pada proyek Supabase, dan seed dunia demo terhadap database sungguhan (butuh migrasi dijalankan di Supabase).

## 15–16 Desember 2026 · Revisi kolaborasi, panduan, notifikasi, dan QA

- **Perbaikan**: menandai tugas selesai kini mencatat kontribusi (sebelumnya tidak), dengan Urungkan yang menarik menitnya. Wrapped Bersama dan kartu progres tidak bisa dibuat saat angkanya 0.
- **Sosial**: Cara memulai empat langkah, daftar pengguna untuk menambah teman, tag `@nama` dan `@semua` dengan notifikasi (migrasi 7), kartu progres baru, kartu Kontribusi anggota, Pembagian tugas dua warna, Tab Tugas yang menyegarkan diri sendiri.
- **Peta Beban**: tabel anggota × minggu dengan legenda, nilai tengah, dan peta harian bertanggal.
- **Landing dan panduan**: section Bersama, Panduan publik `/panduan`, tombol "?" di dashboard, animasi GSAP yang menghormati gerak dikurangi.
- **Notifikasi**: hapus satu, hapus yang sudah dibaca, dan hapus semua dengan konfirmasi.
- **QA**: sembilan bug tampilan ditemukan dan diperbaiki ([Laporan QA](QA_REPORT.md)).
- **Dokumentasi**: [Fitur](FEATURES.md) dengan 24 tangkapan layar, [Alur pengguna](USER_FLOW.md), dan enam diagram di `docs/images/`.

Pemeriksaan: lihat [Testing](TESTING.md#qa-16-desember-2026). Belum diperiksa: migrasi 7 di proyek Supabase.
