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

## Kolaborasi (migrasi 4)

[`20261214000000_collaboration.sql`](../supabase/migrations/20261214000000_collaboration.sql) menghubungkan akun sungguhan. Tabel pribadi (`profiles`, `deadlines`, `task_steps`, `progress_logs`, `weekly_capacities`) dan kebijakannya tidak berubah: akun lain tetap tidak bisa membacanya. Migrasi ini menghapus tabel simulasi draf sebelumnya (`study_friends`, `streak_*`) bila pernah dijalankan.

| Tabel | Isi | Aturan akses |
| --- | --- | --- |
| `public_profiles` | `username` unik (`^[a-z0-9_]{3,20}$`), `display_name` | Dibaca semua akun yang masuk (untuk pencarian). Diisi trigger dari `profiles`; pemilik hanya bisa mengubah username. |
| `friendships` | `requester_id`, `addressee_id`, `status` pending/accepted/declined | Satu baris per pasangan (indeks unik `least/greatest`). Kedua pihak membaca; peminta membuat; penerima menjawab; keduanya menghapus. |
| `groups` | `name` 1 sampai 40, `description` maks. 200 | Anggota membaca. Dibuat hanya lewat `create_group()`. Pemilik mengubah nama dan deskripsi, dan menghapus. |
| `group_members` | `role` owner/member, `joined_on`, `workload_sharing` private/basic/detailed (bawaan private), `auto_share_progress` (bawaan false) | Anggota membaca. Anggota hanya mengubah dua kolom berbaginya sendiri. Keluar sendiri atau dikeluarkan pemilik. Trigger: maks. 12 anggota, selalu ada pemilik. |
| `group_invitations` | `invitee_id` atau `token_hash` (SHA-256), `status`, `expires_at` (7 hari), `uses` | Undangan ke teman oleh anggota (harus teman, belum anggota, satu terbuka per orang); tautan oleh pemilik. Penerima menolak; pemilik mencabut. Diterima lewat fungsi. |
| `group_messages` | `kind` text/announcement/progress/system, `body` maks. 2000, `payload`, `reply_to` | Anggota membaca dan menulis; pengumuman hanya pemilik; pesan sistem hanya dari fungsi. Tidak bisa diubah. |
| `message_reactions` | `message_id`, `user_id`, `emoji` (6 pilihan) | Anggota membaca dan bereaksi; hanya reaksi sendiri yang bisa dihapus. |
| `notifications` | `kind`, `group_id`, `actor_id`, `payload` (termasuk nama kelompok), `read_at` | Penerima membaca, menandai dibaca, menghapus. Hanya trigger yang menulis. |
| `notification_preferences` | enam saklar, semuanya bawaan menyala | Pemilik saja. Dibaca `notify()` sebelum menulis notifikasi. |
| `nudges` | `sender_id`, `recipient_id`, `message_index`, `sent_on` | Unik per pengirim, penerima, dan tanggal. Trigger: tanggal hari ini pengirim, maks. 3 per hari, tidak ke orang yang sudah berkontribusi. |
| `group_streak_repairs` | `group_id`, `repaired_on` | Anggota membaca dan menambah. |
| `group_day_marks` | `group_id`, `day` | Ditulis `mark_group_day_complete()` saja, sekali per hari. |
| `group_wrapped` | `period_from`, `period_to`, `data` (snapshot JSON) | Anggota membaca dan membuat; pembuat atau pemilik menghapus. |

### Fungsi

| Fungsi | Dipanggil oleh | Pemeriksaan |
| --- | --- | --- |
| `create_group(name, description)` | Aksi buat kelompok | Masuk, maks. 10 kelompok; membuat pemilik dan pesan sistem. |
| `accept_group_invitation(id, sharing)` | Aksi terima undangan | Milik pemanggil, masih terbuka, belum kedaluwarsa. |
| `my_group_invitations()` | Halaman Streak bersama | Undangan terbuka milik pemanggil beserta nama kelompok yang belum bisa ia baca. |
| `preview_group_link(hash)`, `redeem_group_link(hash, sharing)` | Halaman tautan undangan | Token ada, belum dicabut, belum kedaluwarsa; tidak bergabung dua kali. |
| `set_member_role(group, user, role)` | Tab Anggota | Pemanggil pemilik; trigger menjaga pemilik terakhir. |
| `group_member_calendars(group)` | Snapshot kelompok | Pemanggil anggota; hanya hari kerja dan zona waktu. |
| `group_contributions(group, from, to)` | Streak, Wrapped | Pemanggil anggota; rentang maks. 366 hari; menit hanya untuk anggota yang berbagi atau pemanggil sendiri. |
| `mark_group_day_complete(group)` | Setelah progres disimpan | Pemanggil anggota; memeriksa kontribusi dan hari kerja setiap anggota sendiri. |

`notify()`, `post_system_message()`, `join_group_as()`, dan `make_username()` tidak bisa dipanggil dari browser. Semua fungsi memakai `search_path = ''`. Akses `anon` dicabut dari semua tabel baru.

### Realtime

`group_messages`, `message_reactions`, dan `notifications` ditambahkan ke publikasi `supabase_realtime` bila publikasinya ada. `message_reactions` memakai `replica identity full` agar penghapusan reaksi sampai ke peserta lain.

### Uji

[`supabase/tests/collaboration.sql`](../supabase/tests/collaboration.sql) menjalankan tiga akun di Postgres lokal dan memeriksa aturan di atas; caranya di [`supabase/tests/README.md`](../supabase/tests/README.md).

## Tugas Kelompok (migrasi 5)

[`20261214120000_group_tasks.sql`](../supabase/migrations/20261214120000_group_tasks.sql) menambah tugas bersama yang dipecah menjadi bagian. Tabel pribadi dan kebijakannya tidak berubah.

| Tabel | Isi | Akses |
| --- | --- | --- |
| `group_tasks` | Judul, catatan, deadline, kesulitan, pembuat. | Anggota membaca; pembuat atau pemilik menghapus (RLS). Insert dan update hanya lewat fungsi. |
| `group_task_parts` | Judul bagian, estimasi (kelipatan 30), menit selesai, status `open`/`claimed`/`done`, pemegang, `deadline_id` (tugas pribadi pemegang, unik, `on delete set null`). | Anggota membaca; semua perubahan lewat fungsi dan trigger. |

Fungsi (semuanya `security definer`, memeriksa keanggotaan sendiri):

- `create_group_task(group, title, description, due, difficulty, parts)`: 1–12 bagian, deadline hari ini sampai setahun (tanggal hari ini milik pembuat), maks. 100 tugas per kelompok. Tidak menulis ke planner siapa pun.
- `add_group_task_part()`, `remove_group_task_part()`: pembuat atau pemilik; hanya bagian terbuka, dan tugas selalu punya paling tidak satu bagian.
- `claim_group_task_part(part, title, description)`: satu-satunya jalan ke planner, dan hanya planner pemanggil. Membuat satu baris `deadlines` milik pemanggil dengan estimasi bagian dan deadline serta kesulitan tugas, lalu menautkannya. Ditolak bila bagian sudah diambil atau deadline lewat.
- `release_group_task_part(part, delete_personal)`: pemegang melepas (dan boleh menghapus salinannya sendiri); pemilik kelompok bisa membebaskan bagian orang lain, yang hanya memutus tautan tanpa menyentuh planner orang itu.

Trigger:

- `deadlines_sync_group_part`: perubahan estimasi, menit selesai, atau status tugas pribadi diteruskan ke bagian (status Selesai menjadi `done`; dibuka lagi menjadi `claimed`). Arahnya satu: dari tugas pribadi ke bagian.
- `group_task_parts_normalize`: bagian yang belum selesai dan kehilangan pemegang atau tugas pribadinya (dilepas, tugas pribadi dihapus, akun dihapus) kembali `open`.
- `group_members_release_parts`: anggota yang keluar melepaskan bagiannya yang belum selesai; tugas pribadinya tetap ada.
- `group_task_parts_changed`: pesan sistem di obrolan (diambil, dilepas, selesai, semua bagian selesai) dan notifikasi `group_task` (tugas baru ke anggota, bagian diambil ke pembuat, tugas selesai ke semua).

Notifikasi: jenis `group_task` ditambahkan ke `notifications`, dan kolom `tasks` (bawaan aktif) ke `notification_preferences`; `notify()` diganti untuk membacanya. Sebelum migrasi ini dijalankan, aplikasi tetap bisa menyimpan preferensi lain.

Uji: [`supabase/tests/group-tasks.sql`](../supabase/tests/group-tasks.sql) menjalankan empat akun sampai `ALL GROUP TASK CHECKS PASSED`.

## Mengubah Tugas Kelompok (migrasi 6)

[`20261214130000_group_task_edits.sql`](../supabase/migrations/20261214130000_group_task_edits.sql) hanya menambah fungsi; tidak ada tabel baru.

- `can_manage_group_task(task)`: pembuat tugas atau pemilik kelompok.
- `update_group_task(task, title, description, due, difficulty)`: deadline yang dipindah harus dari hari ini sampai setahun (tanggal hari ini milik pengubah); deadline yang tidak diubah boleh tetap di masa lalu, seperti tugas pribadi. Perubahan nama atau deadline menulis pesan sistem `task_updated` dan notifikasi `group_task` (`event: updated`) ke setiap pemegang bagian. Planner pemegang tidak diubah.
- `update_group_task_part(part, title, minutes)`: hanya bagian yang belum diambil; estimasi bagian yang dipegang hidup di planner pemegangnya.
- `sync_my_group_task_part(part, title)`: pemegang sendiri menyamakan deadline dan judul salinannya dengan tugas kelompok. Satu-satunya fungsi yang mengubah `deadlines` setelah klaim, dan hanya milik pemanggil.

## Tag di obrolan (migrasi 7)

[`20261216000000_chat_mentions.sql`](../supabase/migrations/20261216000000_chat_mentions.sql) tidak menambah tabel. Tag disimpan di `payload` pesan (`mentions`: daftar id, `mention_all`: boolean).

- Jenis notifikasi `mention` ditambahkan. `notify()` memperlakukannya seperti obrolan, jadi saklar obrolan juga membisukan tag.
- Trigger `clean_message_mentions` (BEFORE INSERT) menyisakan tag hanya untuk anggota kelompok saat ini selain pengirim, dan `mention_all` hanya bila nilainya tepat `true` pada pesan teks atau pengumuman. Jenis pesan lain, termasuk kartu progres, tidak boleh membawa tag.
- `on_message_created` diganti: anggota yang ditag mendapat notifikasi `mention`, anggota lain notifikasi obrolan biasa.

**Menghapus notifikasi** tidak butuh migrasi. Kebijakan `notifications: recipient deletes` (`using auth.uid() = recipient_id`) sudah ada sejak migrasi 4.

Uji: [`supabase/tests/mentions.sql`](../supabase/tests/mentions.sql) memeriksa tag, tag semua, tag yang salah bentuk, saklar obrolan, dan penghapusan notifikasi (tidak bisa menghapus milik orang lain; hapus semua hanya menghapus milik sendiri), sampai `ALL MENTION CHECKS PASSED`.
