# CitiCho

CitiCho membantu pengguna menjawab satu pertanyaan: apa yang bisa saya cicil hari ini dengan waktu yang saya punya? Pengguna mengumpulkan tenggat di satu tempat, melihat jadwal pribadi, dan menyesuaikan rencana ketika waktunya berubah. Repository ini sekarang berisi landing page di `/`.

## Menjalankan proyek

Lingkungan pengembangan memakai Node.js 24.9.0 dan npm. Jalankan perintah berikut dari root repository.

```sh
npm ci
npm run dev
```

Buka http://localhost:3000. Next.js mengunduh Plus Jakarta Sans dan Archivo Black saat kompilasi pertama, lalu menyajikan file font dari aplikasi.

| Perintah | Fungsi |
| --- | --- |
| `npm run build` | Memeriksa TypeScript dan membuat build produksi. |
| `npm start` | Menjalankan hasil build produksi. |
| `npm run lint` | Memeriksa repository dengan ESLint. |
| `npm run typecheck` | Menghasilkan tipe route dan memeriksa TypeScript. |
| `npm run format -- <file>` | Memformat file yang dipilih dengan Prettier. |
| `npm run format:check -- <file>` | Memeriksa format tanpa menulis file. |

## Struktur folder

```text
app/                      Root layout, token global, dan halaman /
components/               Sumber React Bits yang dipasang lewat registry shadcn
components/ui/            Wrapper proyek untuk React Bits dan tombol dasar
hooks/                    Hook perilaku: media query, reduced motion, parallax, navbar, section aktif, jalur benang
lib/                      Registrasi GSAP, token gerak, dan aturan status beban
features/landing/
  content/                Teks Indonesia dan Inggris, satu file per section
  model/                  Data contoh dan perhitungan (rencana cicilan, sel wordmark)
  components/             Komponen interaktif khusus landing
  illustrations/          Gambar SVG yang dibuat tangan untuk Manfaat
  sections/               Satu file TSX dan satu file CSS per section
  InkMarks.tsx            Coretan spidol dan panah petunjuk
  preferences.ts          Tema dan bahasa yang disimpan di browser
docs/                     Dokumentasi produk, desain, dan progres
```

Urutan halaman: Navbar, Hero, Masalah, Manfaat, Cara Kerja, Fitur, Demo, FAQ, Footer. `app/page.tsx` hanya menyusun section. Teks tidak ditulis langsung di komponen, tetapi diambil dari `features/landing/content/`.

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

- Setiap section memiliki satu fokus animasi. Efek masuk (`ScrollEntrance`) dan parallax (`useParallax`) adalah gerak pendukung.
- Arah efek masuk mengikuti benda yang diwakilinya: `laid` untuk kertas yang diletakkan, `dropped` untuk stiker yang jatuh, `fromStart` dan `fromEnd` untuk benda di sisi kolom, `rise` untuk wordmark.
- Parallax hanya untuk lapisan dekoratif. Tandai elemennya dengan `data-depth="near"` atau `data-depth="far"`. Jangan pasang parallax dan efek masuk pada elemen yang sama, dan jangan beri parallax pada elemen yang menjadi titik lintasan pesawat.
- Animasi hanya mengubah `transform` dan `opacity`.
- Pakai `useGSAP` dengan `scope`, lalu bungkus animasi dengan `gsap.matchMedia()` dan `motionQuery.full`. Pengguna dengan `prefers-reduced-motion: reduce` langsung melihat keadaan akhir.
- Gunakan `revertOnUpdate: true` jika animasi `from()` bergantung pada bahasa atau data yang bisa berubah.
- Gerak yang berjalan lebih dari lima detik wajib punya tombol jeda.

| Section | Fokus animasi | Tujuan |
| --- | --- | --- |
| Hero | Penjadwal tenggat (interaksi utama) | Menunjukkan tugas enam jam terbagi ke hari sebelum tenggat. Geser tenggat dengan mouse, sentuhan, atau tombol panah. |
| Masalah | Kata menyala satu per satu mengikuti scroll | Membaca masalah sebaris demi sebaris |
| Manfaat | Sel sesi muncul sekali | Menunjukkan tiga sesi pada lembar jadwal |
| Cara Kerja | Benang yang tergambar saat scroll | Menghubungkan empat langkah |
| Fitur | Batang heatmap tumbuh sekali | Memperlihatkan arti Peta Beban |
| Demo | Kartu demo melebar menjadi ruang penuh (ScrollExpand), didahului pita moto | Mengajak masuk ke Ruang Demo sebelum CTA |
| Footer | Sel wordmark terisi di sekitar kursor atau jari | Penutup yang bisa dimainkan |

Pesawat kertas (`features/landing/components/PaperPlaneFlight.tsx`) terbang mengikuti scroll dari sudut penjadwal hero, melewati Masalah, lalu mendarat di lembar jadwal Manfaat. Jalurnya dihitung dari elemen bertanda `data-flight-stop` (`start`, `via`, `land`). Sel sesi di Manfaat muncul tepat saat pesawat mendarat karena keduanya memakai `scrollStart.land`.

## Komponen React Bits

Komponen dipasang per komponen dengan `npx shadcn add @react-bits/<Nama>-TS-CSS` dan tidak dipakai langsung oleh section. Section memakai wrapper di `components/ui/`.

| Sumber | Wrapper | Lokasi pakai | Alasan dan kustomisasi |
| --- | --- | --- | --- |
| `components/CardNav.tsx` | `components/ui/CardMenu.tsx` | Navbar di bawah 900 px | Menu kartu memberi tiap tujuan ruang untuk petunjuk singkat. Warna diganti token, panah dihapus, target sentuh 44 px, tinggi kartu tetap. |
| `components/ScrollReveal.tsx` | `components/ui/InkReveal.tsx` | Section Masalah | Kalimat masalah terbaca bertahap. Rotasi dan blur dimatikan, kata tersorot memakai `primary`. State `mounted` dihapus agar lolos lint. |
| `components/CurvedLoop.tsx` | `components/ui/MottoRibbon.tsx` | Section Demo | Pita moto menjadi jeda sebelum CTA. Ditambah prop `paused`, tombol jeda/putar, dan berhenti total saat jeda. Tampil diam pada reduced motion. |
| `components/AnimatedContent.tsx` | `components/ui/ScrollEntrance.tsx` | Judul Manfaat, Cara Kerja, Fitur, FAQ; catatan Manfaat; wordmark footer | Efek masuk saat scroll. Lima gaya dengan arah dan putaran berbeda, tanpa blur. Pemicu memakai `clamp()` agar elemen di dasar halaman tetap muncul, dan pembaruan ref dipindah ke effect agar lolos lint. |
| `components/ScrollExpand.tsx` | `components/ui/ExpandingStage.tsx` | Section Demo | Kartu demo melebar penuh saat di-scroll. Menerima ilustrasi alih-alih gambar, mulai miring lalu lurus, overlay baru bisa diklik setelah terlihat, fokus keyboard langsung membuka panel penuh, dan memanggil `ScrollTrigger.refresh()` saat tinggi track berubah. Panel langsung penuh pada reduced motion. Komponen ini menganimasikan `clip-path`, pengecualian yang disengaja dari aturan transform dan opacity. |

## Dokumentasi

- [Catatan keputusan desain](docs/DESIGN_DECISIONS.md)
- [Fondasi visual](docs/DESIGN_SYSTEM.md)
- [Progres dan hasil pemeriksaan](docs/PROGRESS.md)
- [Roadmap](docs/ROADMAP.md)
- [Arsitektur dan alur data](docs/ARCHITECTURE.md)
- [Model data awal](docs/DATABASE.md)
- [Kontrak API awal](docs/API.md)
- [Aturan beban dan usulan penjadwalan](docs/BUSINESS_LOGIC.md)
