# Alur pengguna CitiCho

Panduan langkah demi langkah untuk mencoba CitiCho, ditulis untuk juri dan pembaca non-teknis. Setiap langkah menyebut **apa yang dilakukan** dan **apa yang seharusnya terlihat**. Tangkapan layar setiap halaman ada di [Fitur](FEATURES.md).

## Gambaran besar

CitiCho menjawab satu pertanyaan: **apa yang bisa saya cicil hari ini dengan waktu yang saya punya?**

Mahasiswa sering menunda tugas sampai dua malam terakhir sebelum tenggat. CitiCho memecah setiap tugas menjadi **cicilan 30 menit** dan menyebarkannya ke hari-hari sebelum tenggat. Jadwalnya tidak pernah melebihi jam luang yang diisi sendiri oleh mahasiswa. Bila tugas tidak muat, CitiCho memberitahunya lebih awal, bukan di malam terakhir.

Karena banyak tugas kuliah dikerjakan berkelompok, CitiCho juga punya ruang **Belajar bersama**: tugas kelompok dibagi per bagian, setiap anggota mengambil bagiannya sendiri, dan kelompok menjaga streak bersama. Semua ini dilakukan tanpa ada yang bisa mengubah jadwal pribadi orang lain.

---

## Skenario 1: Merencanakan tugas sendiri (sekitar 5 menit)

![Alur pribadi](images/alur-pribadi.svg)

| # | Lakukan | Yang terlihat |
| --- | --- | --- |
| 1 | Buka halaman utama, tekan **Coba akun demo**. | Langsung masuk sebagai Alya ke halaman **Hari ini**. Pita kuning "Data simulasi" menandai akun demo. |
| 2 | Baca kartu **Cicilan hari ini**. | Tugas hari ini dengan kotak-kotak (1 kotak = 30 menit) dan label tenggat, misalnya "Tenggat 2 hari lagi". |
| 3 | Tekan tanda **?** di samping "Skor beban". | Penjelasan singkat: Skor Beban membandingkan jam terjadwal dengan jam luang. Tutup dengan Esc. |
| 4 | Buka **Tugas** lalu **Tambah tugas**, pilih cara **Ceritakan**. Ketik: *"Laporan praktikum kumpul Jumat depan, sekitar 4 jam, agak susah"*. | Asisten mengisi formulir: judul, tanggal Jumat depan, 4 jam, kesulitan 4. Semuanya bisa diubah sebelum disimpan. |
| 5 | Simpan, lalu buka **Jadwal Cicil**. | Tugas baru sudah terbagi ke hari-hari sebelum Jumat. Skor beban minggu ini ikut berubah. |
| 6 | Kembali ke **Hari ini**, tekan **Mulai fokus**. | Timer 30 menit berjalan dan judul tab ikut menghitung mundur. Untuk mencoba, tekan **Selesai sekarang** lalu beri rating. |
| 7 | Atau tekan **Selesai dicicil**. | Satu kotak tercoret dan notifikasi singkat muncul. Menit tercatat untuk streak dan Statistik. |
| 8 | Di **Tugas**, tekan **Tandai selesai** pada sebuah kartu. | Kartu pindah ke kolom Selesai. Pesan menyebut berapa menit yang dicatat sebagai kerja hari ini, dan tombol **Urungkan** menarik menit itu kembali. |
| 9 | Buka **Statistik** dan **Wrapped**. | Rekap minggu ini dan kartu story yang bisa diunduh. |

**Yang perlu diperhatikan**

- Jadwal dihitung ulang setiap ada perubahan: tugas baru, jam luang diubah, atau cicilan selesai.
- Bagian yang tidak muat tidak hilang. Ia muncul di **Belum muat di jadwal** dengan dua pilihan: ubah tenggat atau tambah waktu luang.
- Skor Beban sampai 70 berarti lega, 71 sampai 100 padat, dan di atas 100 overload.

---

## Skenario 2: Mengerjakan tugas kelompok (sekitar 10 menit, dua jendela)

![Alur kelompok](images/alur-kelompok.svg)

Siapkan dua jendela browser: jendela biasa sebagai **Alya**, dan jendela privat (Incognito) sebagai **Raka** (tombol Raka di halaman Masuk).

| # | Siapa | Lakukan | Yang terlihat |
| --- | --- | --- | --- |
| 1 | Alya | Buka **Streak bersama**. | Kartu **Cara memulai bersama teman** (4 langkah dengan centang otomatis) dan **Pilih dari daftar pengguna**. |
| 2 | Alya | Di daftar pengguna, ketik sebagian nama, lalu tekan **Tambah**. | Permintaan terkirim dan orang itu hilang dari daftar. Bila sudah berteman, ia ada di daftar teman. |
| 3 | Alya | Tekan **Buat kelompok**, beri nama. | Langsung dibawa ke tab **Anggota** untuk mengundang. |
| 4 | Alya | Tekan **Undang** di samping Raka. | Undangan terkirim. |
| 5 | Raka | Lonceng menunjukkan angka baru. Buka, lalu terima undangan dan pilih tingkat berbagi. | Raka masuk kelompok. Bawaannya **Privat**: kelompok hanya tahu Raka sudah bekerja atau belum. |
| 6 | Alya | Tab **Tugas**, lalu **Tugas kelompok baru**. Pilih **Ceritakan**: *"Makalah basis data 4 bab, kumpul tanggal 30"*. | Asisten mengisi nama, deadline, kesulitan, dan pembagian bagian (misalnya per bab). Tidak ada nama orang. |
| 7 | Raka | Tab **Tugas**, tekan **Ambil** pada satu bagian, lalu konfirmasi. | Layar konfirmasi menjelaskan bahwa bagian itu masuk ke planner Raka saja. Setelahnya, bagian itu muncul di **Tugas** dan **Jadwal Cicil** milik Raka. |
| 8 | Alya | Lihat tab **Tugas**. | Bagian tadi bertanda "Dikerjakan" atas nama Raka, dan halaman memperbarui diri sendiri. **Pembagian tugas** menunjukkan jam yang dipegang setiap anggota. |
| 9 | Raka | Di **Hari ini**, tekan **Selesai dicicil** pada bagian itu. | Progres bagian di kelompok ikut naik, dan Raka tercatat berkontribusi hari ini. |
| 10 | Alya | Tab **Obrolan**: ketik `@`, pilih **Raka**, kirim. | Raka mendapat notifikasi "Alya menandaimu di …" beserta cuplikan pesan; di obrolan, pesan itu bertanda "Kamu ditag". |
| 11 | Alya | Tab **Streak**, lalu **Senggol** anggota yang belum bekerja. | Anggota itu mendapat kalimat penyemangat. Batasnya 1 per orang per hari. |
| 12 | Alya | Tab **Peta Beban**. | Tabel beban per anggota: hari ini dan empat minggu, berwarna Lega, Padat, atau Overload. Anggota Privat tampil "Belum dibagikan". |
| 13 | Alya | Tab **Wrapped**, pilih 7 hari, lalu **Buat Wrapped**. | Rangkuman kelompok. Bila belum ada kontribusi sama sekali, tombolnya menolak dan menjelaskan alasannya. |

**Yang perlu diperhatikan**

- **Tidak ada yang bisa menulis ke planner orang lain.** Bagian hanya masuk planner orang yang menekan Ambil. Hal ini dijaga database dan diuji otomatis.
- **Streak kelompok** bertambah bila setiap anggota yang bekerja hari itu berkontribusi minimal 30 menit. Kerja satu orang tidak bisa menutupi anggota lain.
- **Bagikan progres** di obrolan nonaktif selama angkanya 0, jadi tidak ada kartu "0 jam".

![Dari kerja ke kontribusi](images/alur-kontribusi.svg)

---

## Skenario 3: Membersihkan notifikasi (1 menit)

![Alur notifikasi](images/alur-notifikasi.svg)

| # | Lakukan | Yang terlihat |
| --- | --- | --- |
| 1 | Tekan lonceng di kanan atas. | Daftar notifikasi terbaru dengan tiga tombol di atas: **Tandai semua dibaca**, **Hapus yang sudah dibaca**, **Hapus semua**. |
| 2 | Tekan **×** di satu notifikasi. | Notifikasi itu langsung hilang dan pesan "1 notifikasi dihapus." muncul. |
| 3 | Tekan **Tandai semua dibaca**, lalu **Hapus yang sudah dibaca**. | Angka merah hilang, lalu daftar kosong. |
| 4 | Tekan **Hapus semua**. | Muncul konfirmasi "Hapus semua notifikasi? Ini tidak bisa dibatalkan." dengan **Ya, hapus semua** dan **Batal**. |

---

## Privasi dalam satu gambar

![Apa yang dilihat kelompok](images/privasi.svg)

Setiap anggota memilih sendiri apa yang dilihat kelompok, per kelompok, dan bisa mengubahnya kapan saja di tab **Pengaturan** kelompok. Judul tugas, catatan, jadwal harian, dan percakapan dengan asisten **tidak pernah** dibagikan, apa pun pilihannya.

---

## Tanpa akun

Halaman **[/panduan](../app/panduan/page.tsx)** (tautan "Panduan" di landing page, section Cara Kerja) menjelaskan semua aturan di atas tanpa perlu masuk.
