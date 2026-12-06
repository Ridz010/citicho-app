# Arsitektur CitiCho

## Rancangan fondasi 00.3

### User flow dari sisi pengguna

CitiCho membantu pengguna menjawab “Apa yang bisa saya cicil hari ini dengan waktu yang saya punya?” Pengguna mengumpulkan tenggat di satu tempat, melihat jadwal pribadi, dan dapat menyesuaikan rencana ketika waktunya berubah. Tujuannya mengurangi beban mengingat dan menyusun ulang tugas. Penggunaan bersama kelas atau tim adalah alur opsional.

#### 1. Dari satu tenggat ke jadwal pribadi

```mermaid
flowchart TD
    A["Masuk atau daftar"] --> B["Beranda pribadi"]
    B --> T["Tambah Tenggat: judul, tanggal, estimasi"]
    T --> C{"Kapasitas minggu ini sudah diisi?"}
    C -->|Belum| K["Isi kapasitas mingguan"]
    K --> J["Jadwal Cicil: tanggal dan durasi per tenggat"]
    C -->|Sudah| J
    J --> U["Sesuaikan waktu tersedia, estimasi, atau tanggal"]
    U --> J
```

Misalnya pengguna menyimpan “Basis Data”, tenggat 12 Desember, estimasi 6 jam. Tenggat tetap tersimpan ketika pengguna melengkapi kapasitas. Di Jadwal Cicil, pengguna melihat kapan mengerjakan tugas itu, durasi per hari, dan sisa yang belum mendapat alokasi. Manfaat ini tersedia sejak tenggat pertama, termasuk ketika pengguna bekerja sendiri. Pembagian persis keenam jam masih menunggu keputusan kalender kerja.

#### 2. Dari peta beban ke usulan pengelola

Alur ini dimulai jika pengguna memilih bergabung ke ruang, misalnya lewat undangan kelas dengan nama panggilan. Ambang kontributor hanya mengatur kapan beban gabungan ruang dapat ditampilkan.

```mermaid
flowchart TD
    P["Anggota atau pengelola membuka Peta Beban"] --> W["Pilih minggu"]
    W --> C{"Minimal 5 kontributor memenuhi syarat?"}
    C -->|Belum| H["Data belum cukup (minimal 5 kontributor)"]
    C -->|Ya| A["Lihat beban dan kapasitas gabungan serta status minggu"]
    A --> R["Buka Laporan untuk melihat saran penyesuaian"]
    A -->|Pengelola| S["Pilih tenggat bersama dan coba tanggal baru"]
    S --> V["Bandingkan minggu terdampak sebelum dan sesudah"]
    V -->|Batalkan| P
    V -->|Simpan usulan| Q["Usulan berstatus menunggu; tenggat asli tetap berlaku"]
```

Contoh layar untuk lima kontributor menampilkan **12 jam beban / 16 jam kapasitas · 75% · Padat**. Dengan empat kontributor, layar hanya menampilkan pesan ambang privasi. Pemeriksaan yang sama berlaku untuk laporan serta setiap minggu sebelum dan sesudah simulasi. Selisih hanya muncul bila kedua sisi lolos ambang. Bila tenggat sudah diedit orang lain sebelum usulan disimpan, pengelola perlu membuka pratinjau baru.

#### 3. Mencoba alur lengkap lewat Ruang Demo

Dari landing page, pengunjung memilih **Coba Ruang Demo** dan masuk sebagai pengelola simulasi tanpa login. Beranda menampilkan **Data simulasi**. Pengunjung dapat menambah tenggat, melihat Jadwal Cicil, mencoba perubahan tanggal di Peta Beban, lalu membuka Laporan. Label simulasi menyertai seluruh alur. **Reset demo** mengembalikan dataset awal untuk sesi pengunjung itu saja.

**Fokus review pribadi.** Uji apakah pengguna bisa menemukan cicilan hari ini setelah memasukkan satu tugas, memahami bagian yang belum muat, dan menyesuaikan jadwal ketika waktu tersedia berkurang. Pembagian kapasitas bagi pengguna yang bergabung di beberapa ruang dibahas saat mereview fitur kolaborasi.

### Pembagian tanggung jawab

Halaman App Router menyusun fitur. Komponen presentasi menerima data tampilan dan callback. Saat fitur pertama dibuat, letakkan akses data di modul fitur dan gunakan kontrak yang sama untuk sumber mock maupun API. Komponen Button, ikon, dan animasi tidak menghitung jadwal atau persentase beban.

| Alur | Tanggung jawab |
| --- | --- |
| Tenggat pribadi | Layanan memvalidasi pemilik, estimasi, dan tanggal. Perubahan tenggat atau kapasitas memicu penghitungan ulang jadwal pemilik. |
| Heatmap dan laporan | Layanan agregasi memilih kontributor per ruang dan minggu, memeriksa ambang privasi, lalu menghasilkan respons yang aman untuk disajikan. |
| Simulator | Layanan memverifikasi peran pengelola dan menghitung dua skenario dari satu versi data. Tombol simpan membuat usulan terpisah dari tenggat. |
| Demo | Sesi demo memilih salinan seed tersendiri. Semua operasi, termasuk reset, terikat ke penyimpanan demo milik sesi tersebut. |

Session, room membership, dan mode demo ditentukan di sisi server sebelum akses data. Respons pribadi dan kolektif menggunakan cache privat atau `no-store`. Cache lintas sesi berisiko menampilkan data lama setelah izin anggota berubah. Pada tahap mock, gunakan fixture simulasi saja.

Model relasional adalah rancangan logis. Pemilihan backend, database, penyedia autentikasi, dan mekanisme penyimpanan demo menunggu proposal PHASE 06.
