# Verifikasi fondasi

Milestone 00.4, 6 Desember 2026. Pemeriksaan memakai halaman starter dari build produksi dengan rancangan 00.3 pada commit `47acd90`.

| Pemeriksaan | Hasil |
| --- | --- |
| `npm run build` | Kompilasi, TypeScript, dan pembuatan halaman statis berhasil. |
| `npm run lint` | 0 error. Tiga peringatan penggunaan `<img>` pada BounceCards, CardNav, dan MagicBento. Tinjau ukuran dan sumber gambar ketika komponen tersebut digunakan. |
| `npm run format:check -- app/page.tsx components/ui/button.tsx` | Kedua file sesuai format Prettier. |
| Edge, lebar 360 dan 1280 px | Lebar dokumen sama dengan viewport. Plus Jakarta Sans termuat, bahasa dokumen Indonesia, judul tab CitiCho. |
| CTA dan keyboard | CTA menggunakan latar #DBE64C dan teks #001F3F, berubah warna saat hover, lalu bergeser 2 px saat ditekan. Keempat tautan dapat menerima fokus yang terlihat melalui Tab. |
| Tiga contoh JSON dalam kontrak API | Contoh jadwal memuat alokasi 60 menit. Respons di bawah ambang hanya memuat minggu, status, dan pesan. Contoh lima kontributor menghasilkan 720/960 × 100 = 75%, berstatus Padat. |

## Cakupan tahap berikutnya

Pengujian fitur pribadi dimulai saat pengguna dapat menyimpan tenggat dan kapasitas, membaca cicilan hari ini, lalu mengubah rencana. Ketika API tersedia, uji otorisasi serta privasi dengan permintaan nyata untuk empat dan lima kontributor pada heatmap, laporan, dan kedua sisi simulasi. Pemeriksaan contoh JSON saat ini hanya memverifikasi isi kontrak.
