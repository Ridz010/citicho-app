# CitiCho

**Cicil tugas kuliah 30 menit sehari, sendiri atau bersama kelompok.**

CitiCho membantu mahasiswa menjawab satu pertanyaan: *apa yang bisa saya cicil hari ini dengan waktu yang saya punya?* Setiap tugas dipecah menjadi cicilan 30 menit dan disebar ke hari-hari sebelum tenggat, tanpa pernah melebihi jam luang yang diisi sendiri. Bila beban terlalu berat, CitiCho memberi tahu lebih awal, bukan di malam terakhir. Untuk tugas kelompok, setiap anggota mengambil bagiannya sendiri, dan kelompok menjaga streak bersama tanpa ada yang bisa mengubah jadwal pribadi orang lain.

![Halaman Hari ini](docs/screenshots/10-hari-ini.png)

## Untuk juri: mulai dari sini

| Ingin… | Baca |
| --- | --- |
| Mencoba aplikasi langkah demi langkah (5–10 menit) | [Alur pengguna](docs/USER_FLOW.md) |
| Melihat setiap fitur beserta tangkapan layarnya | [Fitur](docs/FEATURES.md) |
| Mengetahui hasil pengujian dan batasan yang jujur | [Laporan QA](docs/QA_REPORT.md) |
| Memahami cara kerja di balik layar | [Arsitektur](docs/ARCHITECTURE.md) |

Cara tercepat: buka aplikasi, tekan **Coba akun demo**, lalu ikuti [Skenario 1](docs/USER_FLOW.md#skenario-1-merencanakan-tugas-sendiri-sekitar-5-menit).

## Fitur utama

| | Fitur | Singkatnya |
| --- | --- | --- |
| 📅 | **Jadwal Cicil otomatis** | Tugas dipotong jadi cicilan 30 menit di hari sebelum tenggat; tenggat terdekat dan tugas tersulit didahulukan. |
| 📊 | **Skor Beban** | Jam terjadwal dibanding jam luang, tugas sulit dihitung lebih berat. Sampai 70 lega, di atas 100 overload, diproyeksikan empat minggu ke depan. |
| 🤖 | **Asisten AI** | Satu kalimat atau file soal (PDF, Word, foto) menjadi tugas terisi; roadmap langkah; saran mingguan. Tidak menyimpan apa pun tanpa persetujuan. |
| ⏱️ | **Sesi fokus dan streak** | Timer kerja dan jeda, rating rasa berat yang menyesuaikan bobot pribadi, streak dan lencana. |
| 🧾 | **Statistik dan Wrapped** | Rekap mingguan dan kartu story yang bisa dibagikan. |
| 👥 | **Belajar bersama** | Teman (pilih dari daftar pengguna), kelompok, obrolan realtime dengan tag @nama dan @semua, Senggol Teman, streak kelompok. |
| 🧩 | **Tugas Kelompok** | Tugas dipecah per bagian, setiap anggota mengambil sendiri, bagian masuk planner pribadinya, progres mengalir kembali ke kelompok. |
| 🗺️ | **Peta Beban kelompok** | Tabel beban setiap anggota (hari ini dan empat minggu), dengan tingkat berbagi Privat, Dasar, atau Rinci yang dipilih sendiri. |
| 🔔 | **Notifikasi** | Realtime, bisa diatur per jenis, dan bisa dibersihkan: hapus satu, hapus yang sudah dibaca, atau hapus semua. |
| 📖 | **Panduan** | Panduan publik di `/panduan` tanpa akun, Panduan di dashboard, dan tombol "?" di samping angka penting. |

## Alur dalam gambar

| Pribadi | Kelompok |
| --- | --- |
| ![Alur pribadi](docs/images/alur-pribadi.svg) | ![Alur kelompok](docs/images/alur-kelompok.svg) |
| **Dari kerja ke kontribusi** | **Apa yang dilihat kelompok** |
| ![Alur kontribusi](docs/images/alur-kontribusi.svg) | ![Privasi](docs/images/privasi.svg) |

![Arsitektur](docs/images/arsitektur.svg)

## Teknologi

Next.js 16.5 (App Router, Server Actions, Cache Components), React 19, TypeScript, Tailwind CSS 4, GSAP 3, Supabase (Auth, Postgres dengan Row Level Security, Realtime), OpenRouter untuk AI, Vitest, dan zod.

Repository ini berisi landing page di `/`, Panduan publik di `/panduan`, autentikasi (`/login`, `/signup`), dan aplikasi di `/dashboard`. Model AI diatur dari `.env.local`; bawaannya model gratis `nvidia/nemotron-3.5-super-vl:free`, dan `openai/gpt-4o-mini` bisa dipakai setelah akun OpenRouter berisi kredit.

## Menjalankan proyek

Lingkungan pengembangan memakai Node.js 24.9.0 dan npm.

1. Pasang dependensi: `npm ci`.
2. Salin `.env.example` menjadi `.env.local`, lalu isi kunci Supabase dan OpenRouter. Keterangan tiap variabel ada di file itu.
3. Buat tabel database: buka Supabase Dashboard > SQL Editor, lalu jalankan isi setiap file di [`supabase/migrations/`](supabase/migrations/) secara berurutan menurut namanya:
   1. `20261210000000_personal_planner.sql`: profil, tugas, kapasitas mingguan, kuota asisten.
   2. `20261211000000_task_board_and_progress.sql`: kesulitan, catatan, kolom Kanban, dan riwayat progres.
   3. `20261212000000_roadmap_focus_and_assistant.sql`: langkah roadmap, panjang sesi fokus, percakapan asisten, dan sumber riwayat progres.
   4. `20261214000000_collaboration.sql`: profil publik (username), pertemanan, kelompok dan peran, undangan (ke teman dan lewat tautan), obrolan, reaksi, notifikasi dan preferensinya, senggolan, penyelamat streak, dan snapshot Wrapped Bersama, semuanya dengan RLS. Tanpa migrasi ini fitur perencanaan tetap berjalan; halaman Streak bersama menampilkan petunjuk menjalankannya.
   5. `20261214120000_group_tasks.sql`: Tugas Kelompok (tugas bersama yang dipecah menjadi bagian), fungsi ambil dan lepas bagian, sinkronisasi progres dari tugas pribadi, dan jenis notifikasi `group_task`. Tanpa migrasi ini tab Tugas menampilkan petunjuk menjalankannya; fitur lain tetap berjalan.
   6. `20261214130000_group_task_edits.sql`: mengubah nama, catatan, deadline, dan kesulitan tugas kelompok, mengubah bagian yang belum diambil, dan menyamakan salinan di planner pemegang atas pilihannya sendiri.
   7. `20261216000000_chat_mentions.sql`: tag anggota di obrolan (@nama dan @semua). Tag dipangkas ke anggota kelompok saja, dan yang ditag mendapat notifikasi sendiri.

   Obrolan dan notifikasi memakai Supabase Realtime. Migrasi menambahkan tabelnya ke publikasi `supabase_realtime`; pastikan Realtime aktif di Project Settings. Tanpa Realtime, obrolan memuat ulang tiap 15 detik dan notifikasi tiap menit.

   Dengan Supabase CLI yang sudah ditautkan, cukup `npx supabase db push`.
4. Tambahkan `http://localhost:3000/auth/callback` (dan alamat produksi) ke Supabase > Authentication > URL Configuration > Redirect URLs agar tautan konfirmasi email bekerja.
5. Jalankan `npm run dev` dan buka http://localhost:3000.

Next.js mengunduh Plus Jakarta Sans dan Archivo Black saat kompilasi pertama, lalu menyajikan file font dari aplikasi.

| Perintah | Fungsi |
| --- | --- |
| `npm run build` | Memeriksa TypeScript dan membuat build produksi. |
| `npm start` | Menjalankan hasil build produksi. |
| `npm test` | Menjalankan uji unit Vitest (jadwal, validasi, asisten, aturan sosial, Tugas Kelompok, tag, kontribusi). |
| `npm run lint` | Memeriksa repository dengan ESLint. |
| `npm run typecheck` | Menghasilkan tipe route dan memeriksa TypeScript. |
| `npm run format -- <file>` | Memformat file yang dipilih dengan Prettier. |
| `npm run format:check -- <file>` | Memeriksa format tanpa menulis file. |

Aturan sosial di database (RLS, undangan, batas senggolan, privasi menit, Tugas Kelompok, tag, hapus notifikasi) diuji dengan [`supabase/tests/collaboration.sql`, `group-tasks.sql`, dan `mentions.sql`](supabase/tests/README.md) pada Postgres lokal sekali pakai. Hasil pemeriksaan terakhir ada di [Laporan QA](docs/QA_REPORT.md).

## Akun demo

Halaman Masuk menampilkan tiga akun demo dengan tombol masuk satu klik. Ketiganya akun sungguhan yang saling berteman, sehingga alur dua orang (undangan, obrolan, senggolan) bisa dicoba dengan masuk sebagai akun lain di jendela privat.

| Akun | Email | Username | Kata sandi |
| --- | --- | --- | --- |
| Alya (utama) | `demo@citicho.app` | `alya_demo` | `cicil-sedikit-2026` |
| Raka | `raka.demo@citicho.app` | `raka_demo` | `cicil-sedikit-2026` |
| Nadia | `nadia.demo@citicho.app` | `nadia_demo` | `cicil-sedikit-2026` |

Akun dibuat otomatis oleh server pada percobaan masuk pertama, lalu diisi enam tugas contoh yang tanggalnya relatif terhadap hari ini, satu roadmap, dan riwayat sesi fokus dua minggu terakhir supaya Statistik dan kebiasaan langsung terisi. Ketiga akun punya kapasitas dan ritme berbeda (Alya padat, Raka overload, Nadia lega) sehingga Peta Beban kelompok menunjukkan sebaran nyata. Dunia demo berisi kelompok **Kelompok Basis Data** (Alya pemilik, berbagi Rinci; Raka berbagi Dasar dan membagikan progres otomatis; Nadia Privat) dengan riwayat obrolan, satu permintaan pertemanan Raka ke Nadia, dan undangan Raka untuk Alya ke kelompok kedua. Streak kelompok dihitung dari sesi contoh yang benar-benar tersimpan, bukan angka karangan. Semua layar menampilkan pita **Data simulasi** dengan tombol Reset: Reset mengembalikan data perencanaan akun yang menekannya serta seluruh bagian bersama (kelompok, pertemanan, obrolan, notifikasi akun demo); data perencanaan dua akun lainnya hanya diisi ulang bila kosong. Akun demo dipakai bersama, jadi pengunjung bisa saling melihat perubahan. Kunci `SUPABASE_SERVICE_ROLE_KEY` wajib untuk akun demo dan untuk Peta Beban kelompok. Keputusan dan risikonya dicatat di [arsitektur](docs/ARCHITECTURE.md#akun-demo).

## Asisten AI

Asisten memakai model gratis lewat OpenRouter, dengan batas 20 permintaan per jam per akun. Yang bisa dilakukan:

- **Satu kalimat** menjadi formulir tugas yang terisi.
- **Beberapa tugas sekaligus** dari daftar teks atau **file tugas** (PDF, Word `.docx`, `.txt`/`.md`, atau foto PNG/JPG/WebP, maks. 4 MB). Tiap tugas mendapat tenggat, jam, dan tingkat kesulitan beserta alasannya; semuanya bisa diubah sebelum disimpan. Jenis file diperiksa dari byte awalnya. Teks PDF dibaca dengan `unpdf`, Word dengan `mammoth`, dan foto dikirim ke model visi. File hanya ada di memori selama permintaan dan tidak disimpan.
- **Roadmap**: satu tugas dipecah jadi 2 sampai 8 langkah; tanggal tiap langkah diambil dari jadwal cicilan.
- **Saran mingguan** dan **konsultasi** yang membaca tugas, skor beban, dan kebiasaan dari riwayat sesi fokus.

## Struktur folder

Kode mengikuti pembagian lapisan: **domain** (aturan murni, tanpa I/O), **server** (akses data, hanya berjalan di server), **actions** (Server Action sebagai batas masuk dari browser), dan **components** (tampilan). Arah ketergantungan selalu ke dalam: komponen memanggil aksi, aksi memanggil server dan domain, domain tidak bergantung pada apa pun. Rinciannya ada di [arsitektur](docs/ARCHITECTURE.md).

```text
app/                        Rute App Router; tiap page hanya menyusun fitur
  login/ signup/            Halaman autentikasi (statis)
  panduan/                  Panduan publik tanpa akun (statis)
  auth/callback/            Penerima tautan konfirmasi email
  dashboard/                Shell aplikasi, Hari ini, Tenggat, Jadwal Cicil, Pengaturan,
                            streak/ (kelompok dan sub-halamannya), invite/[token] (tautan undangan)
proxy.ts                    Menyegarkan sesi Supabase dan menjaga rute /dashboard
components/                 Chrome aplikasi (sidebar, header, menu akun), field form bersama
components/ui/              Primitif shadcn yang disesuaikan, wrapper React Bits, InkMarks
features/
  auth/                     Skema masuk/daftar, akun demo, Server Action, sesi (DAL), UI auth
  planner/
    domain/                 Tanggal, algoritma Jadwal Cicil, validasi, seed demo (+ uji)
    server/                 Repository Supabase, snapshot per request, seed demo
    actions.ts              Tenggat, progres, kapasitas, profil, reset demo
    components/             Halaman aplikasi dan primitif sel 30 menit
    content.ts              Teks Indonesia dan Inggris
  social/                   Kolaborasi: aturan streak, senggolan, Peta Beban, Wrapped Bersama (+ uji), repository,
                            snapshot per request, dunia demo, aksi, UI kelompok dan obrolan realtime
  assistant/                Prompt, skema JSON, client OpenRouter, kuota, UI asisten
  landing/                  Landing page (lihat bagian berikut)
hooks/                      Hook perilaku: media query, reduced motion, parallax, navbar
lib/                        GSAP, token gerak, status beban, preferensi, rute, client Supabase
supabase/migrations/        Skema database dan Row Level Security
supabase/tests/             Uji perilaku SQL multi-akun untuk migrasi kolaborasi
docs/                       Dokumentasi produk, desain, arsitektur, QA, dan progres
  screenshots/              Tangkapan layar untuk Fitur dan Alur pengguna
  images/                   Diagram alur (SVG)
```

Landing page tersusun dari Navbar, Hero, Masalah, Manfaat, Cara Kerja, Fitur, Bersama, Demo, FAQ, Footer. `app/page.tsx` hanya menyusun section dan teksnya diambil dari `features/landing/content/`.

## Token desain

Semua warna berasal dari `app/globals.css` dan tersedia sebagai utilitas Tailwind.

| Token | Terang | Gelap | Dipakai untuk |
| --- | --- | --- | --- |
| `background` | `#FFFFFF` | Midnight Mirage `#001F3F` | Latar halaman |
| `paper` | Praxeti White `#F6F7ED` | `#0A2A4A` | Lembar jadwal, catatan, dan panel |
| `foreground` | Midnight Mirage | Praxeti White | Teks, garis, dan bayangan padat |
| `primary` | Picture Book Green `#00804C` | Mantis `#74C365` | Tautan, sorotan kata, sel terisi |
| `accent` | First Colors of Spring `#DBE64C` | sama | CTA utama, coretan spidol, footer |
| `comfortable` / `busy` / `overload` | Mantis / Spring / Nuit Blanche | sama | Status Lega, Padat, Overload |

Tipografi memakai Archivo Black (`--font-display`) untuk judul dan Plus Jakarta Sans untuk teks. Motif identitas adalah sel persegi membulat dari logo; satu sel mewakili 30 menit.

## Panduan animasi

GSAP 3 dan `@gsap/react` diregistrasi sekali di `lib/gsap.ts` (ScrollTrigger, Flip, DrawSVGPlugin, MotionPathPlugin, SplitText). Durasi, easing, stagger, dan titik mulai scroll ada di `lib/motion.ts`. Jangan menulis angka waktu langsung di komponen.

- Landing memakai dial MOTION 3. Setiap section punya satu fokus animasi; efek masuk (`ScrollEntrance`) dan parallax (`useParallax`) adalah gerak pendukung.
- Arah efek masuk mengikuti benda yang diwakilinya: `laid` untuk kertas yang diletakkan, `dropped` untuk stiker yang jatuh, `fromStart` dan `fromEnd` untuk benda di sisi kolom, `rise` untuk wordmark.
- Parallax hanya untuk lapisan dekoratif. Tandai elemennya dengan `data-depth="near"` atau `data-depth="far"`. Jangan pasang parallax dan efek masuk pada elemen yang sama, dan jangan beri parallax pada elemen yang menjadi titik lintasan pesawat.
- Animasi hanya mengubah `transform` dan `opacity` (pengecualian: `clip-path` di ScrollExpand).
- Pakai `useGSAP` dengan `scope`, lalu bungkus animasi dengan `gsap.matchMedia()` dan `motionQuery.full`. Pengguna dengan `prefers-reduced-motion: reduce` langsung melihat keadaan akhir.
- Gunakan `revertOnUpdate: true` jika animasi `from()` bergantung pada bahasa atau data yang bisa berubah.
- Gerak yang berjalan lebih dari lima detik wajib punya tombol jeda.
- Judul section memakai `features/landing/components/SectionHeading.tsx`: stiker kuning ditempel (`motionEase.slap`), kata judul naik satu per satu lewat SplitText, coretan spidol tergambar, lalu pengantar muncul. Semua sekali jalan.
- Doodle SVG ada di `features/landing/illustrations/Doodles.tsx`. Path yang digambar GSAP diberi `data-draw` dan memakai `currentColor` agar mengikuti tema.

| Section | Fokus animasi | Tujuan |
| --- | --- | --- |
| Hero | Penjadwal tenggat (Flip), coretan spidol, lembar kuning ber-parallax; jam weker di samping "kumpul." tergambar, jarum berputar satu jam lalu jam bergoyang; petunjuk "Geser tenggatnya" ditempel dan panahnya tergambar | Menunjukkan tugas enam jam terbagi ke hari sebelum tenggat. Jam memberi wajah pada tenggat. Geser tenggat dengan mouse, sentuhan, atau tombol panah. |
| Masalah | Kalimat menyala per kata; tiga tenggat jatuh dan menumpuk di Kamis dan Jumat pada lembar "Minggu ini", lalu lingkaran coretan melingkari dua hari itu dan bulan dengan "z" muncul di Jumat | Memperlihatkan masalahnya sebagai kalender: dua malam terakhir yang penuh |
| Manfaat | Sel sesi muncul saat pesawat mendarat; label "Minggu ini" ditempel; panah tangan dari lembar jadwal ke tiap catatan tergambar (desktop) | Tugas dari hero tiba sebagai tiga sesi, dan catatan terbaca sebagai lanjutan jadwal |
| Cara Kerja | Benang yang tergambar saat scroll, catatan masuk dari sisinya, ikon langkah (pensil, jam, kalender, panah tukar) tergambar saat benang tiba | Menghubungkan empat langkah |
| Fitur | Baris masuk berselang kiri-kanan, panah tangan dari teks ke pratinjaunya tergambar (desktop); sel cicilan terisi, berkas jatuh dan langkah roadmap tercentang, batang minggu tumbuh, jam fokus menghitung mundur tiga detik | Setiap pratinjau memeragakan fiturnya sekali |
| Demo | Pita moto (dengan tombol jeda), lalu kartu miring melebar menjadi panggung berisi pratinjau Hari ini dari akun demo | Mengajak masuk ke akun demo asli |
| FAQ | Tanda tanya ditulis lalu titiknya jatuh; pertanyaan masuk berurutan | Mengisi kolom kiri yang kosong di bawah pengantar |
| Footer | Kalimat penutup naik per kata (SplitText); sel wordmark terisi di sekitar kursor atau jari | Penutup yang bisa dimainkan |

Pesawat kertas (`features/landing/components/PaperPlaneFlight.tsx`) terbang mengikuti scroll dari sudut penjadwal hero, melewati Masalah, lalu mendarat di lembar jadwal Manfaat. Jalurnya dihitung dari elemen bertanda `data-flight-stop` (`start`, `via`, `land`).

## Komponen React Bits

Komponen dipasang per komponen dengan `npx shadcn add @react-bits/<Nama>-TS-CSS` dan tidak dipakai langsung oleh section. Section memakai wrapper di `components/ui/`.

| Sumber | Wrapper | Lokasi pakai | Alasan dan kustomisasi |
| --- | --- | --- | --- |
| `components/CardNav.tsx` | `components/ui/CardMenu.tsx` | Navbar di bawah 900 px | Menu kartu memberi tiap tujuan ruang untuk petunjuk singkat. Warna diganti token, panah dihapus, target sentuh 44 px, tinggi kartu tetap. |
| `components/ScrollReveal.tsx` | `components/ui/InkReveal.tsx` | Section Masalah | Kalimat masalah terbaca bertahap. Rotasi dan blur dimatikan, kata tersorot memakai `primary`. |
| `components/CurvedLoop.tsx` | `components/ui/MottoRibbon.tsx` | Section Demo | Pita moto menjadi jeda sebelum CTA, dengan tombol jeda/putar. Diam pada reduced motion. |
| `components/AnimatedContent.tsx` | `components/ui/ScrollEntrance.tsx` | Catatan Manfaat; wordmark footer | Efek masuk saat scroll dengan arah dan putaran berbeda, tanpa blur. |
| `components/ScrollExpand.tsx` | `components/ui/ExpandingStage.tsx` | Section Demo | Kartu miring melebar penuh saat di-scroll. Isinya pratinjau Hari ini akun demo; scrim diturunkan ke 0,3 agar pratinjau tetap terlihat di sekitar panel kertas. Panel langsung penuh pada reduced motion. |
| `components/Magnet.tsx` | `components/ui/MagneticAction.tsx` | Tombol "Coba akun demo" di Hero dan Demo | Tombol condong beberapa piksel ke arah kursor yang mendekat, menandai aksi utama. Diam saat disentuh, saat reduced motion, dan saat sedang memproses. Penulisan ref saat render dipindah ke `useLayoutEffect`. |

## Gerak di aplikasi

Aplikasi memakai token dan aturan yang sama dengan landing (`useGSAP` + `gsap.matchMedia()` + `motionQuery.full`), dengan dial lebih tenang karena dipakai setiap hari.

| Tempat | Gerak | Tujuan |
| --- | --- | --- |
| Masuk / Daftar | Lembar form diletakkan, catatan demo jatuh, coretan spidol tergambar | Satu kolom form di tengah tanpa pratinjau penjadwal, supaya halaman ini terasa berbeda dari landing |
| Hari ini | Sel cicilan terisi satu per satu; sel berubah tercoret saat ditandai selesai | Rencana terbaca sebagai waktu yang disisihkan |
| Empat minggu | Sel beban muncul saat kartu minggu terlihat | Membaca beban dari kiri ke kanan seperti kalender |
| Tenggat | Baris masuk dari sisi kolom | Seperti entri yang ditulis di buku besar |
| Jadwal Cicil | Hari bergeser dari arah minggu yang dituju | Menunjukkan arah waktu saat berpindah minggu |
| Saran asisten | Langkah muncul berurutan | Memisahkan tiap saran |

## Dokumentasi

Untuk pembaca non-teknis:

- [Alur pengguna: skenario mencoba aplikasi](docs/USER_FLOW.md)
- [Fitur lengkap dengan tangkapan layar](docs/FEATURES.md)
- [Laporan QA](docs/QA_REPORT.md)

Untuk pengembang:

- [Catatan keputusan desain](docs/DESIGN_DECISIONS.md)
- [Fondasi visual](docs/DESIGN_SYSTEM.md)
- [Progres dan hasil pemeriksaan](docs/PROGRESS.md)
- [Roadmap](docs/ROADMAP.md)
- [Arsitektur, keamanan, dan alur data](docs/ARCHITECTURE.md)
- [Catatan pengujian](docs/TESTING.md)
- [Model data awal](docs/DATABASE.md)
- [Kontrak API awal](docs/API.md)
- [Aturan beban dan usulan penjadwalan](docs/BUSINESS_LOGIC.md)
