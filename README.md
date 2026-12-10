# CitiCho

CitiCho membantu pengguna menjawab satu pertanyaan: apa yang bisa saya cicil hari ini dengan waktu yang saya punya? Pengguna mengumpulkan tenggat di satu tempat, melihat jadwal pribadi, dan menyesuaikan rencana ketika waktunya berubah.

Repository ini berisi landing page di `/`, autentikasi (`/login`, `/signup`), dan aplikasi pribadi di `/dashboard` yang tersambung ke Supabase serta asisten AI lewat OpenRouter. Halaman aplikasi: Hari ini (cicilan, sesi fokus, catatan kesehatan belajar), Tugas (papan Kanban dan roadmap), Jadwal Cicil, Statistik mingguan, Tanya asisten, Panduan, dan Pengaturan. Modelnya diatur dari `.env.local`; bawaannya model gratis `nvidia/nemotron-3.5-super-vl:free`, dan `openai/gpt-4o-mini` bisa dipakai setelah akun OpenRouter berisi kredit.

## Menjalankan proyek

Lingkungan pengembangan memakai Node.js 24.9.0 dan npm.

1. Pasang dependensi: `npm ci`.
2. Salin `.env.example` menjadi `.env.local`, lalu isi kunci Supabase dan OpenRouter. Keterangan tiap variabel ada di file itu.
3. Buat tabel database: buka Supabase Dashboard > SQL Editor, lalu jalankan isi setiap file di [`supabase/migrations/`](supabase/migrations/) secara berurutan menurut namanya:
   1. `20261210000000_personal_planner.sql`: profil, tugas, kapasitas mingguan, kuota asisten.
   2. `20261211000000_task_board_and_progress.sql`: kesulitan, catatan, kolom Kanban, dan riwayat progres.
   3. `20261212000000_roadmap_focus_and_assistant.sql`: langkah roadmap, panjang sesi fokus, percakapan asisten, dan sumber riwayat progres.

   Dengan Supabase CLI yang sudah ditautkan, cukup `npx supabase db push`.
4. Tambahkan `http://localhost:3000/auth/callback` (dan alamat produksi) ke Supabase > Authentication > URL Configuration > Redirect URLs agar tautan konfirmasi email bekerja.
5. Jalankan `npm run dev` dan buka http://localhost:3000.

Next.js mengunduh Plus Jakarta Sans dan Archivo Black saat kompilasi pertama, lalu menyajikan file font dari aplikasi.

| Perintah | Fungsi |
| --- | --- |
| `npm run build` | Memeriksa TypeScript dan membuat build produksi. |
| `npm start` | Menjalankan hasil build produksi. |
| `npm test` | Menjalankan uji unit Vitest (jadwal, validasi, asisten). |
| `npm run lint` | Memeriksa repository dengan ESLint. |
| `npm run typecheck` | Menghasilkan tipe route dan memeriksa TypeScript. |
| `npm run format -- <file>` | Memformat file yang dipilih dengan Prettier. |
| `npm run format:check -- <file>` | Memeriksa format tanpa menulis file. |

## Akun demo

Halaman Masuk menampilkan akun demo bersama beserta tombol masuk satu klik:

| Email | Kata sandi |
| --- | --- |
| `demo@citicho.app` | `cicil-sedikit-2026` |

Akun dibuat otomatis oleh server pada percobaan masuk pertama, lalu diisi enam tugas contoh yang tanggalnya relatif terhadap hari ini, satu roadmap, dan riwayat sesi fokus dua minggu terakhir supaya Statistik dan kebiasaan langsung terisi. Semua layar menampilkan pita **Data simulasi** dengan tombol Reset. Akun ini dipakai bersama, jadi pengunjung bisa saling melihat perubahan. Keputusan dan risikonya dicatat di [arsitektur](docs/ARCHITECTURE.md#akun-demo).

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
  auth/callback/            Penerima tautan konfirmasi email
  dashboard/                Shell aplikasi, Hari ini, Tenggat, Jadwal Cicil, Pengaturan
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
  assistant/                Prompt, skema JSON, client OpenRouter, kuota, UI asisten
  landing/                  Landing page (lihat bagian berikut)
hooks/                      Hook perilaku: media query, reduced motion, parallax, navbar
lib/                        GSAP, token gerak, status beban, preferensi, rute, client Supabase
supabase/migrations/        Skema database dan Row Level Security
docs/                       Dokumentasi produk, desain, arsitektur, dan progres
```

Landing page tersusun dari Navbar, Hero, Masalah, Manfaat, Cara Kerja, Fitur, Demo, FAQ, Footer. `app/page.tsx` hanya menyusun section dan teksnya diambil dari `features/landing/content/`.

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

GSAP 3 dan `@gsap/react` diregistrasi sekali di `lib/gsap.ts` (ScrollTrigger, Flip, DrawSVGPlugin, MotionPathPlugin). Durasi, easing, stagger, dan titik mulai scroll ada di `lib/motion.ts`. Jangan menulis angka waktu langsung di komponen.

- Landing memakai dial MOTION 2: tiga gerakan, masing-masing menjelaskan konsep "dicicil". Bagian lain diam. Audit antislop 001 (`anti-slop/audit-001-2026-12-11.md`) mencatat alasan pemangkasannya.
- Animasi hanya mengubah `transform` dan `opacity`.
- Pakai `useGSAP` dengan `scope`, lalu bungkus animasi dengan `gsap.matchMedia()` dan `motionQuery.full`. Pengguna dengan `prefers-reduced-motion: reduce` langsung melihat keadaan akhir.
- Gunakan `revertOnUpdate: true` jika animasi `from()` bergantung pada bahasa atau data yang bisa berubah.
- Gerak yang berjalan lebih dari lima detik wajib punya tombol jeda.

| Section | Gerak | Tujuan |
| --- | --- | --- |
| Hero | Judul naik sekali saat halaman dibuka, coretan spidol di bawah "cicil" | Urutan baca pertama |
| Hero | Penjadwal tenggat (Flip) | Menunjukkan tugas enam jam terbagi ke hari sebelum tenggat. Geser tenggat dengan mouse, sentuhan, atau tombol panah. |
| Cara Kerja | Benang yang tergambar saat scroll | Menghubungkan empat langkah menjadi satu jalur |
| Masalah, Manfaat, Fitur, Demo, FAQ, Footer | Diam | Isi dibaca tanpa gangguan |

## Komponen React Bits

Komponen dipasang per komponen dengan `npx shadcn add @react-bits/<Nama>-TS-CSS` dan tidak dipakai langsung oleh section. Section memakai wrapper di `components/ui/`.

| Sumber | Wrapper | Lokasi pakai | Alasan dan kustomisasi |
| --- | --- | --- | --- |
| `components/CardNav.tsx` | `components/ui/CardMenu.tsx` | Navbar di bawah 900 px | Menu kartu memberi tiap tujuan ruang untuk petunjuk singkat. Warna diganti token, panah dihapus, target sentuh 44 px, tinggi kartu tetap. |

ScrollReveal, CurvedLoop, AnimatedContent, dan ScrollExpand pernah dipakai di landing (kalimat Masalah, pita moto, efek masuk judul, kartu demo yang melebar). Keempatnya dilepas setelah audit 001 karena menambah gerak tanpa menjelaskan produk; riwayatnya ada di git.

## Gerak di aplikasi

Aplikasi memakai token dan aturan yang sama dengan landing (`useGSAP` + `gsap.matchMedia()` + `motionQuery.full`), dengan dial lebih tenang karena dipakai setiap hari.

| Tempat | Gerak | Tujuan |
| --- | --- | --- |
| Masuk / Daftar | Diam | Satu kolom form di tengah; tidak ada pratinjau penjadwal, supaya halaman ini terasa berbeda dari landing |
| Hari ini | Sel cicilan terisi satu per satu; sel berubah tercoret saat ditandai selesai | Rencana terbaca sebagai waktu yang disisihkan |
| Empat minggu | Sel beban muncul saat kartu minggu terlihat | Membaca beban dari kiri ke kanan seperti kalender |
| Tenggat | Baris masuk dari sisi kolom | Seperti entri yang ditulis di buku besar |
| Jadwal Cicil | Hari bergeser dari arah minggu yang dituju | Menunjukkan arah waktu saat berpindah minggu |
| Saran asisten | Langkah muncul berurutan | Memisahkan tiap saran |

## Dokumentasi

- [Catatan keputusan desain](docs/DESIGN_DECISIONS.md)
- [Fondasi visual](docs/DESIGN_SYSTEM.md)
- [Progres dan hasil pemeriksaan](docs/PROGRESS.md)
- [Roadmap](docs/ROADMAP.md)
- [Arsitektur, keamanan, dan alur data](docs/ARCHITECTURE.md)
- [Catatan pengujian](docs/TESTING.md)
- [Model data awal](docs/DATABASE.md)
- [Kontrak API awal](docs/API.md)
- [Aturan beban dan usulan penjadwalan](docs/BUSINESS_LOGIC.md)
