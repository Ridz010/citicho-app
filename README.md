# CitiCho

CitiCho membantu siswa, mahasiswa, dan tim merencanakan beban kerja berdasarkan tenggat, estimasi jam, dan kapasitas mingguan. PHASE 01 dimulai dengan navbar landing page di `/`. Gunakan Menu untuk membuka kartu navigasi.

## Menjalankan proyek

Lingkungan audit menggunakan Node.js 24.9.0 dan npm. Jalankan perintah berikut dari root repository.

```sh
npm ci
npm run dev
```

Buka http://localhost:3000. Next.js mengunduh Plus Jakarta Sans saat kompilasi pertama dan menyajikan file font dari aplikasi.

| Perintah | Fungsi |
| --- | --- |
| `npm run build` | Memeriksa TypeScript dan membuat build produksi. |
| `npm start` | Menjalankan hasil build produksi. |
| `npm run lint` | Memeriksa repository dengan ESLint. |
| `npm run typecheck` | Menghasilkan tipe route dan memeriksa TypeScript. |
| `npm run format -- <file>` | Memformat file yang dipilih dengan Prettier. |
| `npm run format:check -- <file>` | Memeriksa format tanpa menulis file. |

## Dokumentasi

- [Roadmap](docs/ROADMAP.md)
- [Progres dan hasil pemeriksaan](docs/PROGRESS.md)
- [Fondasi visual](docs/DESIGN_SYSTEM.md)
- [Arsitektur dan alur data](docs/ARCHITECTURE.md)
- [Model data awal](docs/DATABASE.md)
- [Kontrak API awal](docs/API.md)
- [Aturan beban dan usulan penjadwalan](docs/BUSINESS_LOGIC.md)
