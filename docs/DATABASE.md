# Model data awal

Rancangan logis milestone 00.3. Nama berikut menyatakan kepemilikan dan relasi yang diperlukan kontrak, sebelum pemilihan database dan migrasi.

| Entitas | Identitas, relasi, dan batasan |
| --- | --- |
| User / GuestIdentity | Satu principal berasal dari akun atau sesi tamu. Nama panggilan adalah label tampilan. Server menerbitkan identitas tamu saat undangan valid ditukar. |
| Room | Memiliki jenis kelas, tim kerja, panitia, atau komunitas. Jenis menentukan istilah UI. |
| RoomMember | Menghubungkan satu principal ke satu ruang dengan peran anggota atau pengelola. Pasangan ruang dan principal unik. |
| Invitation | Milik ruang, dibuat pengelola. Simpan hash token dengan masa berlaku dan waktu pencabutan. Penukaran menghasilkan keanggotaan anggota. |
| Capacity | Usulan kapasitas pribadi dalam menit bulat positif per principal dan minggu. Satu nilai berlaku untuk satu minggu. Aturan pembagian kapasitas lintas ruang perlu review. |
| Deadline | Judul, tanggal lokal, pemilik, versi, dan ruang opsional. Tenggat bersama memiliki ruang, peran pengelola sebagai editor, dan daftar penugasan. |
| DeadlineAssignment | Pasangan tenggat dan principal unik. Menyimpan estimasi positif dalam menit milik kontributor. Tenggat pribadi mempunyai satu penugasan pemilik. |
| WorkSchedule | Hasil turunan per penugasan dan tanggal kerja. Durasi terjadwal dan sisa pekerjaan dapat dilacak kembali ke estimasi asal. Strategi menghitung atau menyimpan hasil menunggu persetujuan algoritma. |
| DeadlineProposal | Merujuk ke tenggat ruang, versi dasar, pengusul, tanggal usulan, dan status. Pembuatan usulan tidak memperbarui tanggal tenggat. |

### Siklus data

Pemilik dapat mengubah estimasi pribadinya. Pengelola dapat mengusulkan perpindahan tenggat bersama tanpa membaca estimasi per orang. Semua relasi tenggat, penugasan, usulan, dan keanggotaan ruang diperiksa pada ruang yang sama.

Setelah pengguna keluar, akses ruang dicabut dan agregat dihitung ulang sesuai kebijakan kontributor. Penghapusan akun menghapus identitas serta data pribadi dan membatalkan hasil turunan yang terkait. Retensi tenggat bersama dan usulan yang dibuat akun tersebut perlu keputusan Product Owner. Reset demo mengembalikan seed hanya untuk sesi pemohon.
