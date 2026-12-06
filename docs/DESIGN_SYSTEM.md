# Fondasi visual CitiCho

Milestone 00.1 memakai tema terang Calm Planning dengan palet referensi MP076. Logo dan simbol memakai aset merek di `public/`.

| Warna referensi | Hex | Peran di CitiCho |
| --- | --- | --- |
| Praxeti White | `#F6F7ED` | Latar halaman dan teks pada sel Overload |
| Midnight Mirage | `#001F3F` | Teks utama dan dasar campuran warna netral |
| Picture Book Green | `#00804C` | Aksi utama dan tautan |
| First Colors of Spring | `#DBE64C` | Aksen interaktif dan status Padat |
| Mantis | `#74C365` | Aksi sekunder dan status Lega |
| Nuit Blanche | `#1E488F` | Fokus keyboard dan status Overload |

## Token

`app/globals.css` menyimpan nilai warna dan mengeksposnya melalui Tailwind. Gunakan `bg-background` untuk halaman, `bg-surface` untuk permukaan, serta `text-foreground` dan `text-muted-foreground` untuk hierarki teks. Komponen shadcn menggunakan alias yang sama. Gunakan `border-border` untuk pemisah dan `border-input` untuk batas kontrol.

| Status | Latar | Teks |
| --- | --- | --- |
| Lega | `bg-comfortable` | `text-comfortable-foreground` |
| Padat | `bg-busy` | `text-busy-foreground` |
| Overload | `bg-overload` | `text-overload-foreground` |
| Kosong | `bg-empty` | `text-muted-foreground` |

Saat heatmap dibuat, sertakan label status agar makna setiap sel tetap dapat dibaca tanpa membedakan warnanya.

## Tipografi dan ukuran

Plus Jakarta Sans memberi judul dan teks antarmuka bentuk huruf yang konsisten dengan brief. Root layout memuat subset Latin melalui `next/font/google`. Browser mengambil font dari aplikasi. Build pertama memerlukan akses ke Google Fonts.

Gunakan satuan spacing Tailwind berbasis 0,25 rem. Radius `rounded-sm`, `rounded-md`, `rounded-lg`, dan `rounded-xl` masing-masing setara 4, 8, 12, dan 16 px pada ukuran root 16 px.
