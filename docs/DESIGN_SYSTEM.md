# Fondasi visual CitiCho

Milestone 00.2 menerapkan NeoBrutalism pada kontrol dengan tema terang dan palet referensi MP076. Logo dan simbol memakai aset merek di `public/`.

Pada landing page, tema awal adalah terang dengan bahasa Indonesia. Tombol bulan/matahari mengganti tema dan tombol EN/ID menawarkan bahasa tujuan. Pilihan disimpan di browser. Tema gelap memakai Midnight Mirage sebagai latar, Praxeti White untuk teks, dan mempertahankan teks gelap pada CTA kuning. Navigasi kedua bahasa memakai fragmen URL yang sama.

## Kontrol dan ikon

Judul hero dan Manfaat memakai Archivo Black untuk huruf lebar seperti referensi visual. Plus Jakarta Sans tetap dipakai untuk paragraf, navigasi, dan data jadwal. Coretan SVG menggarisbawahi bagian penting dari judul; panah melengkung menunjuk ke CTA demo. Shuffle memunculkan satu kata pada hero dan menghormati preferensi reduced motion.

Hero mengambil bentuk lembar rencana mingguan. ShapeGrid memakai kotak 40 px seperti kertas grafik. AnimatedContent memunculkan judul dan aksi lebih dulu, disusul lembar mingguan. TechText menyusun judul bulan dan Crosshair membantu mengikuti baris. Pesawat kertas SVG mengikuti scroll menuju Manfaat. Dalam mode reduced motion, bulan tampil sebagai teks biasa dan pesawat diam di tujuan.

MagicBento menempatkan jadwal harian sebagai kartu utama di bagian Manfaat. Kalender, jarum kapasitas, dan pergeseran catatan memakai SVG dengan animasi singkat ketika kartu terlihat. Keterangan teks membawa makna yang sama pada tampilan statis. Pada layar sempit, ketiga manfaat tersusun dalam satu kolom.

Tombol berisi warna memakai garis Midnight Mirage 2 px, label tebal, dan bayangan padat 2 px untuk memperjelas area tekan. Saat ditekan, bayangan hilang. Pergeseran posisi hanya aktif jika preferensi gerak pengguna mengizinkannya. Outline Nuit Blanche dengan jarak 4 px menandai fokus keyboard.

Gunakan `Button` dari `components/ui/button.tsx` untuk aksi. Untuk navigasi, gunakan `asChild` dengan elemen tautan agar perilaku keyboard dan menu konteks browser tetap tersedia. Ikon produk memakai keluarga Phosphor dari `react-icons/pi`. Ikon yang mendampingi label diberi `aria-hidden`; kontrol yang hanya berisi ikon memerlukan nama aksesibel.

Komponen React Bits dipilih per interaksi setelah review desain. Impor komponen tersebut dari fitur yang memakainya agar dependensi animasi hanya dimuat saat diperlukan.

| Warna referensi | Hex | Peran di CitiCho |
| --- | --- | --- |
| Praxeti White | `#F6F7ED` | Latar halaman dan teks pada sel Overload |
| Midnight Mirage | `#001F3F` | Teks utama dan dasar campuran warna netral |
| Picture Book Green | `#00804C` | Tombol default dan tautan teks |
| First Colors of Spring | `#DBE64C` | CTA utama dengan varian `secondary`, aksen interaktif dan status Padat |
| Mantis | `#74C365` | Status Lega |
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
