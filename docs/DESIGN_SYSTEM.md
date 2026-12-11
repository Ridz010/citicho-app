# Fondasi visual CitiCho

Milestone 00.2 menerapkan NeoBrutalism pada kontrol dengan tema terang dan palet referensi MP076. Logo dan simbol memakai aset merek di `public/`.

Pada landing page, tema awal adalah terang dengan bahasa Indonesia. Tombol bulan/matahari mengganti tema dan tombol EN/ID menawarkan bahasa tujuan. Pilihan disimpan di browser. Tema gelap memakai Midnight Mirage sebagai latar, Praxeti White untuk teks, dan mempertahankan teks gelap pada CTA kuning. Navigasi kedua bahasa memakai fragmen URL yang sama.

## Kontrol dan ikon

Judul memakai Archivo Black dan teks memakai Plus Jakarta Sans. Coretan spidol SVG (`MarkerStroke`) menggarisbawahi kata kunci judul dan tergambar sekali dengan DrawSVG. `HintArrow` menunjuk ke penjadwal di hero.

Motif identitas adalah sel persegi membulat dari logo. Satu sel mewakili 30 menit. Motif ini dipakai di penjadwal hero, lembar jadwal Manfaat, penanda langkah Cara Kerja, heatmap Fitur, indikator navbar, dan wordmark footer.

Halaman berlatar putih. Benda yang mewakili kertas (lembar jadwal, catatan tempel, panel) memakai token `paper` dengan garis 2 px dan bayangan padat. Blok footer memakai First Colors of Spring di tema terang dan warna `paper` di tema gelap. Label dan pil yang duduk di halaman memakai pasangan `foreground`/`background` agar tetap punya pelat di kedua tema; isian kuning dan hijau tetap bergaris navy.

Tombol berisi warna memakai garis Midnight Mirage 2 px, label tebal, dan bayangan padat 2 px untuk memperjelas area tekan. Saat ditekan, bayangan hilang. Pergeseran posisi hanya aktif jika preferensi gerak pengguna mengizinkannya. Outline Nuit Blanche dengan jarak 4 px menandai fokus keyboard.

Gunakan `Button` dari `components/ui/button.tsx` untuk aksi. Untuk navigasi, gunakan `asChild` dengan elemen tautan agar perilaku keyboard dan menu konteks browser tetap tersedia. Ikon produk memakai keluarga Phosphor dari `react-icons/pi`. Ikon yang mendampingi label diberi `aria-hidden`; kontrol yang hanya berisi ikon memerlukan nama aksesibel.

Komponen React Bits dipakai melalui wrapper di `components/ui/`; saat ini hanya CardMenu (menu mobile). Daftar dan alasannya ada di README.

Logo dipasang lewat `components/BrandLogo.tsx`, yang memuat `citicho-logo.svg` dan `citicho-logo-dark.svg` lalu menampilkan salah satunya menurut tema. Jangan memberi logo pelat putih.

| Warna referensi | Hex | Peran di CitiCho |
| --- | --- | --- |
| Praxeti White | `#F6F7ED` | Token `paper` untuk lembar dan panel, serta teks pada sel Overload |
| Midnight Mirage | `#001F3F` | Teks utama dan dasar campuran warna netral |
| Picture Book Green | `#00804C` | Tombol default dan tautan teks |
| First Colors of Spring | `#DBE64C` | CTA utama dengan varian `secondary`, coretan spidol, status Padat, dan footer |
| Mantis | `#74C365` | Status Lega |
| Nuit Blanche | `#1E488F` | Fokus keyboard dan status Overload |

## Token

`app/globals.css` menyimpan nilai warna dan mengeksposnya melalui Tailwind. Gunakan `bg-background` untuk halaman, `bg-surface` untuk permukaan, `bg-paper` untuk lembar kertas, serta `text-foreground` dan `text-muted-foreground` untuk hierarki teks. Komponen shadcn menggunakan alias yang sama. Gunakan `border-border` untuk pemisah dan `border-input` untuk batas kontrol.

| Status | Latar | Teks |
| --- | --- | --- |
| Lega | `bg-comfortable` | `text-comfortable-foreground` |
| Padat | `bg-busy` | `text-busy-foreground` |
| Overload | `bg-overload` | `text-overload-foreground` |
| Kosong | `bg-empty` | `text-muted-foreground` |

Saat heatmap dibuat, sertakan label status agar makna setiap sel tetap dapat dibaca tanpa membedakan warnanya.

## Tipografi dan ukuran

Archivo Black memberi judul huruf lebar dan berat. Plus Jakarta Sans dipakai untuk teks antarmuka. Root layout memuat subset Latin keduanya melalui `next/font/google`. Browser mengambil font dari aplikasi. Build pertama memerlukan akses ke Google Fonts.

Gunakan satuan spacing Tailwind berbasis 0,25 rem. Radius `rounded-sm`, `rounded-md`, `rounded-lg`, dan `rounded-xl` masing-masing setara 4, 8, 12, dan 16 px pada ukuran root 16 px.

## Komponen aplikasi

Kelas di `features/planner/components/planner.css` menjaga aplikasi tetap satu bahasa dengan landing.

| Kelas atau komponen | Pakai untuk |
| --- | --- |
| `paper-sheet` (+ `data-focus`) | Lembar kertas. `data-focus` memberi bayangan 6 px untuk satu lembar terpenting per layar. |
| `paper-plain` | Lembar pendamping berlatar `surface` tanpa bayangan. |
| `CellRow` / `.cell[data-state]` | Durasi sebagai sel 30 menit. State: `planned`, `done` (bercoret), `empty` (putus-putus), `over`, serta status `comfortable`, `busy`, `overload`. Selalu dampingi dengan teks jam. |
| `StatusChip` | Label Lega, Padat, Overload, atau "Isi waktu luang". |
| `DueFlag` | Sisa hari menuju tenggat; kuning bila dua hari atau kurang. |
| `ledger` / `ledger-row` | Daftar bergaris putus-putus seperti buku besar. |
| `EmptyNote` | Keadaan kosong dengan satu aksi yang menyelesaikannya. |
| `demo-tape` | Pita kuning Data simulasi dengan tombol Reset, tampil di semua layar akun demo. |
| `PageHeading` | Judul Archivo Black dengan coretan spidol kuning di kata terakhir. |
| `TextField`, `PasswordField`, `FormAlert` (`components/FormFields.tsx`) | Field berlabel dengan petunjuk dan error yang tersambung lewat `aria-describedby`. |

Setiap layar data punya tiga keadaan: skeleton (`PageSkeleton`) selama data di-stream, keadaan kosong (`EmptyNote`), dan keadaan error (`app/dashboard/error.tsx` dengan tombol Coba muat lagi).

### Tugas, papan, dan skor (revisi tahap 1)

| Komponen | Bentuk | Alasan |
| --- | --- | --- |
| Meter kesulitan | Lima kotak 7 px, terisi sebanyak tingkat kesulitan, selalu diikuti kata (Ringan, Sulit). | Memakai kotak sel 30 menit yang sama sebagai penggaris, jadi tidak ada simbol baru yang perlu dipelajari. |
| Label prioritas | Tinggi: pelat tinta penuh. Sedang: garis tinta. Rendah: garis putus-putus abu. Alasannya ditulis di sebelahnya. | Urutan terbaca dari berat tinta, bahkan dalam hitam putih, tanpa menambah warna di luar palet. |
| Papan | Tiga kolom `board-column` di atas `surface`; kartu `task-card` di atas `paper` dengan bayangan kontrol. Kartu pertama di kolom aktif mendapat bayangan 4 px. | Satu titik fokus per kolom: kartu yang perlu dikerjakan lebih dulu. Kolom menjadi garis putus-putus saat kartu diseret di atasnya. |
| Skor beban | Angka Archivo Black besar, penggaris 10 ruas berwarna status, lalu arti dalam satu kalimat. | Angka saja tidak bermakna bagi orang awam; penggaris memperlihatkan seberapa penuh, kalimat menjelaskan apa yang harus dilakukan. |
| Panduan tiga langkah | Lembar `paper-sheet` fokus berisi daftar bernomor; langkah selesai dicoret dan dicentang. | Menunjukkan posisi pengguna baru dan satu tombol untuk langkah berikutnya, lalu hilang sendiri. |

### Roadmap, sesi fokus, catatan, statistik, konsultasi (revisi tahap 2)

Dial tetap ENERGY 2 / RHYTHM 2 / MOTION 2. Aksen kuning tetap satu per layar.

| Komponen | Bentuk | Alasan |
| --- | --- | --- |
| Pilihan cara menambah | Dua radio bawaan yang tampil seperti pelat tekan papan/daftar. | Pola yang sudah dikenal di halaman Tugas; tombol panah bergerak di antara keduanya. |
| Baris tinjauan tugas | Lembar `paper` bergaris tinta, satu per tugas, dengan meter kesulitan di bawah pilihan dan alasan kesulitan sebagai kalimat. | Setiap usulan AI terlihat bisa diubah sebelum disimpan, dan alasannya bisa diperiksa. |
| Roadmap | Daftar langkah bergaris putus-putus dengan kotak centang bawaan 44 px; langkah berikutnya diberi tag kuning bertinta gelap. | Tag memakai aksen yang sama dengan "hari ini" di grafik, dan teks gelap di atas kuning tetap terbaca di kedua tema. |
| Sesi fokus | Hitung mundur Archivo Black besar, lalu jalur blok (fokus bergaris penuh, jeda putus-putus, yang sedang berjalan kuning). Rating berupa lima kartu angka dengan kata. | Jalur blok memakai bahasa sel yang sama dengan jadwal; garis putus-putus berarti "bukan kerja" di semua komponen. |
| Catatan untukmu | Satu lembar di kolom kanan Hari ini. Bila ada peringatan, tepi atasnya putus-putus seperti sobekan blok catatan. | Peringatan tidak mendorong Cicilan hari ini (titik fokus) keluar dari layar pertama. |
| Grafik jam per hari | Satu seri, batang tipis maks. 36 px dengan ujung atas membulat 4 px di atas garis dasar; hari ini kuning. Nilai ditulis di bawah tiap batang, tanpa legenda; tabel tersembunyi untuk pembaca layar dan `title` per batang. | Satu seri tidak butuh legenda; label langsung dan tabel menjamin angka tidak hanya disampaikan lewat tinggi batang. |
| Percakapan | Pertanyaan rata kanan di `surface`, jawaban rata kiri di `paper` dengan bayangan kontrol. | Membedakan siapa yang berbicara tanpa warna baru. |
