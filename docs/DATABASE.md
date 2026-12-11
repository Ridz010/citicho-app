# Model data

## Skema yang sudah diimplementasikan

Tiga migrasi membentuk ruang pribadi di Supabase, dijalankan berurutan:

1. [`20261210000000_personal_planner.sql`](../supabase/migrations/20261210000000_personal_planner.sql): profil, tugas, kapasitas mingguan, dan kuota asisten.
2. [`20261211000000_task_board_and_progress.sql`](../supabase/migrations/20261211000000_task_board_and_progress.sql): kesulitan, catatan, dan kolom papan pada tugas, serta tabel riwayat progres. Baris lama mendapat kolom papan sesuai progresnya.
3. [`20261212000000_roadmap_focus_and_assistant.sql`](../supabase/migrations/20261212000000_roadmap_focus_and_assistant.sql): tabel langkah roadmap dan percakapan asisten, panjang sesi fokus di profil, serta sumber pada riwayat progres. Hanya menambah; data lama tidak berubah.

Semua durasi adalah menit bulat kelipatan 30, satu sel jadwal.

| Tabel | Kolom penting | Batasan dan perilaku |
| --- | --- | --- |
| `profiles` | `id` (= `auth.users.id`), `display_name`, `weekly_capacity_minutes`, `work_days`, `time_zone`, `focus_minutes`, `break_minutes` | Dibuat trigger `on_auth_user_created` dari metadata pendaftaran. Kapasitas 30 sampai 6.720 menit atau kosong. Hari kerja ISO 1 (Senin) sampai 7. Zona waktu bawaan `Asia/Jakarta`. Sesi fokus 15 sampai 90 menit (kelipatan 15, bawaan 30), jeda 5 sampai 30 menit (kelipatan 5, bawaan 5). |
| `deadlines` | `owner_id`, `title`, `description`, `due_date`, `estimated_minutes`, `completed_minutes`, `difficulty`, `status`, `completed_at`, `version` | Judul 1 sampai 120 karakter, catatan paling banyak 1.000. Estimasi 30 sampai 6.000 menit. Progres tidak melebihi estimasi. Kesulitan 1 sampai 5 (bawaan 3). Status `todo`, `doing`, atau `done`; `completed_at` terisi saat masuk `done`. Trigger menaikkan `version` dan `updated_at` pada setiap perubahan. |
| `progress_logs` | `owner_id`, `deadline_id`, `minutes`, `difficulty`, `effort_rating`, `logged_on`, `source` | Satu baris setiap cicilan ditandai (menit positif) atau dibatalkan (negatif), atau setiap sesi fokus selesai. `deadline_id` menjadi kosong bila tugas dihapus agar total minggu lalu tetap benar, dan hanya boleh menunjuk tugas milik sendiri. `effort_rating` 1 sampai 5 diisi dari rating akhir sesi fokus. `source` bernilai `installment` atau `focus`. |
| `task_steps` | `owner_id`, `deadline_id`, `position`, `title`, `estimated_minutes`, `done`, `done_at` | Langkah roadmap satu tugas, posisi 0 sampai 19 unik per tugas, judul 1 sampai 160 karakter, 30 sampai 6.000 menit kelipatan 30. Ikut terhapus bersama tugasnya. Insert hanya untuk tugas milik sendiri. Tanggal target tidak disimpan; dihitung dari jadwal. |
| `assistant_messages` | `owner_id`, `role`, `content`, `created_at` | Percakapan konsultasi: `user` atau `assistant`, 1 sampai 4.000 karakter. Pertanyaan dan jawaban disimpan bersamaan setelah jawaban berhasil. Pengguna bisa menghapus semuanya. |
| `weekly_capacities` | `owner_id`, `week_start`, `capacity_minutes` | Kunci `(owner_id, week_start)`. `week_start` wajib hari Senin. Menimpa kapasitas bawaan profil untuk satu minggu. |
| `ai_requests` | `user_id`, `feature`, `created_at` | Catatan pemakaian asisten untuk kuota per jam. Fitur: `parse_deadline`, `weekly_brief`, `parse_many`, `analyze_file`, `roadmap`, atau `consult`. |

Setiap tabel memakai Row Level Security dengan kebijakan pemilik (`auth.uid()`), dan akses peran `anon` dicabut. Penghapusan akun menghapus seluruh baris terkait lewat `on delete cascade`. Tipe TypeScript yang sesuai ada di `lib/supabase/database.types.ts`.

Entitas ruang kolektif di bawah (Room, RoomMember, Invitation, DeadlineAssignment, DeadlineProposal) belum dibuat. Penyimpanan per minggu mengikuti usulan `Capacity`; `WorkSchedule` tidak disimpan karena jadwal dihitung ulang dari tenggat dan kapasitas pada setiap permintaan.

## Rancangan logis awal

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
