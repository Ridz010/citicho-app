# Kontrak API

## Yang sudah diimplementasikan: Server Action

Ruang pribadi memakai Server Action Next.js, bukan endpoint REST. Aksi berjalan di server, membaca sesi dari cookie, dan dipanggil langsung dari komponen. Bentuk masukan dan aturannya mengikuti kontrak di bawah.

| Aksi | Lokasi | Padanan kontrak | Hasil |
| --- | --- | --- | --- |
| `signIn`, `signUp`, `signOut` | `features/auth/actions.ts` | Autentikasi | Redirect ke `/dashboard`, atau `ActionState` berisi kode error. `signUp` mengembalikan `check_email` bila konfirmasi email aktif. |
| `signInAsDemo` | `features/auth/actions.ts` | `POST /demo/sessions` | Masuk ke akun demo bersama dan mengisi data awal bila kosong. |
| `createDeadline`, `updateDeadline` | `features/planner/actions.ts` | `POST/PATCH /me/deadlines` | Form dengan `title`, `dueDate`, `estimatedHours`, `difficulty` (1 sampai 5, bawaan 3), dan `description` opsional. Ubah memerlukan `id` dan `version`. |
| `deleteDeadline`, `restoreDeadline` | `features/planner/actions.ts` | `DELETE /me/deadlines/{id}` | Hapus mengembalikan salinan tenggat supaya bisa diurungkan. |
| `adjustProgress` | `features/planner/actions.ts` | Baru | Menambah atau mengurangi menit yang sudah dikerjakan, kelipatan 30, dibatasi 0 sampai estimasi. Memindahkan kartu (Belum mulai ke Dikerjakan ke Selesai) dan mencatat ke `progress_logs`. |
| `setTaskStatus` | `features/planner/actions.ts` | Baru | Memindah kartu ke `todo`, `doing`, atau `done`. Mengembalikan kolom sebelumnya untuk Urungkan. |
| `saveProfile` | `features/planner/actions.ts` | `PUT /me/capacity` (bawaan) | Nama, jam luang per minggu, hari kerja. |
| `saveWeekCapacity` | `features/planner/actions.ts` | `PUT /me/capacity/{weekStart}` | Kapasitas khusus satu minggu; `hours: null` menghapusnya. |
| `resetDemoData` | `features/planner/actions.ts` | `POST /demo/reset` | Hanya untuk akun demo. |
| `draftDeadlineFromText` | `features/assistant/actions.ts` | Baru | Kalimat (maks. 300 karakter) menjadi draf `{title, description, dueDate, estimatedHours, difficulty, notes}` beserta nama model yang menjawab. Tidak menyimpan apa pun. |
| `requestWeeklyBrief` | `features/assistant/actions.ts` | Baru | Judul dan paling banyak tiga saran, diurutkan menurut prioritas, dari jadwal, kesulitan, dan skor beban pengguna. |
| `draftTasksFromText` | `features/assistant/actions.ts` | Baru | Daftar tugas (maks. 4.000 karakter) menjadi paling banyak 10 draf `{title, description, dueDate, estimatedHours, difficulty, difficultyReason, notes}`. Tidak menyimpan apa pun. |
| `analyzeTaskFile` | `features/assistant/actions.ts` | Baru | `FormData` berisi `file` dan `language`. PDF, `.docx`, `.txt`/`.md`, PNG, JPG, atau WebP sampai 4 MB, diperiksa dari byte awal. Hasilnya draf seperti di atas. Kode tambahan: `file_missing`, `file_too_large`, `file_type`, `file_empty` (PDF tanpa lapisan teks), `file_unreadable`. |
| `createDeadlines` | `features/planner/actions.ts` | Baru | Menyimpan 1 sampai 10 tugas sekaligus. Satu baris salah membatalkan semuanya dan mengembalikan `rows`: indeks baris ke kode error per kolom. |
| `generateRoadmap` | `features/assistant/actions.ts` | Baru | `{deadlineId, language}`. Model mengusulkan langkah; aplikasi menyesuaikan menitnya ke sisa jam tugas lalu mengganti roadmap lama. Kode `task_finished` untuk tugas yang sudah selesai. |
| `toggleStep` | `features/planner/actions.ts` | Baru | `{stepId, done}`. Tidak mengubah jam tugas. |
| `finishFocusSession` | `features/planner/actions.ts` | Baru | `{deadlineId, minutes, effortRating}`: menit kelipatan 30 dicatat sebagai progres dengan sumber `focus` dan rating 1 sampai 5 (atau `null`). |
| `saveFocusSettings` | `features/planner/actions.ts` | Baru | `{focusMinutes, breakMinutes}` sesuai batas di model data. |
| `sendConsultMessage`, `clearConsultation` | `features/assistant/actions.ts` | Baru | Pertanyaan (maks. 600 karakter) dijawab dari tugas, skor beban, kebiasaan, dan 8 pesan terakhir. Pertanyaan dan jawaban disimpan setelah berhasil. |

### Kolaborasi (`features/social/`)

Semua aksi memeriksa sesi, memvalidasi input dengan zod, dan mengembalikan `{ ok: true, data }` atau `{ ok: false, code }`. Database tetap memeriksa ulang lewat RLS dan fungsi `security definer`.

| Aksi | Hasil |
| --- | --- |
| `searchUsers`, `browseUsers({offset})` | Cari dari awal username; daftar pengguna 12 per halaman tanpa teman dan permintaan tertunda. |
| `sendFriendRequest`, `respondFriendRequest`, `removeFriendship`, `changeUsername` | Pertemanan dan username. |
| `createGroup`, `renameGroup`, `removeGroup`, `saveMySharing`, `changeMemberRole`, `removeGroupMember`, `leaveGroup` | Kelompok, peran, dan tingkat berbagi sendiri. |
| `inviteFriendToGroup`, `createInviteLink`, `revokeInvitation`, `respondGroupInvitation`, `previewInviteLink`, `joinWithLink` | Undangan ke teman dan lewat tautan (token hanya ditampilkan sekali). |
| `sendMessage({groupId, body, replyTo, announcement, mentions, mentionAll})` | Pesan teks atau pengumuman. Tag divalidasi terhadap anggota kelompok. Mengembalikan `{id, payload}`. |
| `shareProgressCard` | Kartu progres hari ini atau streak pribadi. Ditolak `nothing_to_share` bila angkanya 0. |
| `toggleReaction`, `loadMessages` | Reaksi dan halaman pesan sebelumnya. |
| `nudgeMember`, `repairGroupStreak` | Senggol Teman, penyelamat streak. |
| `createGroupWrapped`, `removeGroupWrapped` | Wrapped Bersama. Ditolak `nothing_to_wrap` bila kontribusi pada rentang itu 0. |
| `fetchNotifications`, `readNotifications` | Daftar dan tandai dibaca. |
| `removeNotifications({ids?} \| {scope: "read" \| "all"})` | Menghapus notifikasi milik sendiri: yang dipilih, semua yang sudah dibaca, atau semuanya. Mengembalikan `{removed}`. |
| `saveNotificationPreferences` | Saklar per jenis notifikasi. |
| `createGroupTask`, `updateGroupTask`, `removeGroupTask`, `addTaskPart`, `updateTaskPart`, `removeTaskPart` | Tugas Kelompok (`task-actions.ts`). |
| `claimTaskPart`, `releaseTaskPart`, `syncMyTaskPart` | Ambil, lepas, dan samakan bagian di planner sendiri. |
| `draftGroupTaskFromText`, `draftGroupTaskFromFile` | Draf tugas kelompok dari asisten (`assistant-actions.ts`). Tidak menyimpan apa pun. |

`setTaskStatus` (planner) kini juga mengembalikan `filledMinutes`, yaitu menit yang dicatat saat tugas ditandai selesai, dan menerima `takeBackMinutes` untuk Urungkan.

Jadwal tidak punya endpoint terpisah: `getPlannerSnapshot()` di server menghitungnya setiap kali halaman dirender.

Kode error dikembalikan sebagai string dan diterjemahkan di UI: `invalid_input` (beserta `fieldErrors`), `invalid_credentials`, `email_not_confirmed`, `rate_limited`, `not_found`, `conflict`, `save_failed`, `forbidden`, `demo_unavailable`, `database_unavailable`, serta kode asisten `not_configured` (401/403), `quota` (402, kredit OpenRouter habis), `busy` (429, 502, 503, 504: model gratis ramai atau provider kehabisan waktu), `timeout` (45 detik), `upstream`, dan `invalid_output`. Penyebab teknisnya dicatat di log server dengan awalan `[assistant]`, tanpa kunci API.

## Rancangan REST awal

Usulan milestone 00.3. Prefix contoh adalah `/api/v1`. ID bersifat opak. Durasi memakai menit bulat, tanggal kalender memakai `YYYY-MM-DD`, dan versi adalah bilangan bulat yang berubah setiap kali sumber diperbarui. Endpoint berikut menjadi acuan bersama untuk mock dan implementasi backend.

## Identitas dan ruang

| Operasi | Masukan | Hasil |
| --- | --- | --- |
| `POST /invitations/redeem` | Token undangan dan nickname | Validasi token di server, lalu kembalikan `roomId`, peran anggota, serta cookie sesi tamu yang aman jika diperlukan. Nama panggilan yang sama tidak memberikan akses ke identitas yang sudah ada. |
| `POST /demo/sessions` | Tanpa login | Buat sesi demo tersendiri dengan peran pengelola simulasi. Respons menyertakan `mode: "demo"` dan `label: "Data simulasi"`. |
| `POST /demo/reset` | Cookie sesi demo | Pulihkan dataset awal untuk sesi ini, hapus usulan lokal, dan kembalikan metadata demo. Sesi produksi tidak dapat mengakses operasi ini. |

## Ruang pribadi

| Operasi | Masukan | Hasil |
| --- | --- | --- |
| `PUT /me/capacity/{weekStart}` | `{"capacityMinutes":960}` | Kapasitas efektif pemilik. Tolak nol, negatif, dan pecahan. |
| `POST /me/deadlines` | `{"title":"Basis Data","dueDate":"2026-12-12","estimatedMinutes":360}` | 201 dengan ID dan versi tenggat. Pemilik diturunkan dari sesi. Jadwal dapat dibaca setelah penambahan pertama. |
| `PATCH /me/deadlines/{id}` | Versi dasar dan field yang berubah | Tenggat terkini dan versi baru. Hitung ulang jadwal terkait. |
| `DELETE /me/deadlines/{id}` | Versi dasar melalui `If-Match` | 204 setelah tenggat dan alokasi terkait dihapus. |
| `GET /me/schedule?weekStart=2026-12-07` | Sesi pribadi | Daftar tanggal dengan alokasi `deadlineId` dan `minutes`, serta sisa yang belum terjadwal. Jika kapasitas belum tersedia, kembalikan `state: "capacity_required"`. |

Contoh bentuk hasil jadwal berikut menunjukkan satu alokasi. Distribusi hari berasal dari algoritma yang masih perlu persetujuan.

```json
{
  "state": "ready",
  "weekStart": "2026-12-07",
  "days": [
    {"date": "2026-12-08", "allocations": [{"deadlineId": "d1", "minutes": 60}]}
  ],
  "unallocated": []
}
```

## Beban ruang dan simulator

Anggota ruang dapat membaca heatmap dan laporan. Server memeriksa keanggotaan sebelum membaca data. Semua contoh minggu menggunakan tanggal mulai yang eksplisit untuk menghindari ketergantungan pada zona waktu browser.

**GET /rooms/{roomId}/workload?weekStart=2026-12-07** mengembalikan satu dari dua bentuk berikut. Contoh pertama berlaku untuk empat kontributor.

```json
{
  "weekStart": "2026-12-07",
  "state": "insufficient_data",
  "message": "Data belum cukup (minimal 5 kontributor)"
}
```

Contoh kedua memakai lima kontributor dan perhitungan 720/960 pada dokumen aturan bisnis.

```json
{
  "weekStart": "2026-12-07",
  "state": "available",
  "contributors": 5,
  "workloadMinutes": 720,
  "capacityMinutes": 960,
  "percentage": 75,
  "status": "busy"
}
```

| Operasi | Masukan dan izin | Hasil |
| --- | --- | --- |
| `GET /rooms/{roomId}/report?weekStart=…` | Anggota ruang | Ringkasan dan saran dari minggu yang dapat ditampilkan. Untuk minggu yang tertutup, gunakan bentuk `insufficient_data` di atas. |
| `POST /rooms/{roomId}/simulations` | Pengelola, `{"deadlineId":"d1","proposedDueDate":"2026-12-19","baseVersion":3}` | ID simulasi privat dan daftar minggu terdampak dengan `before` serta `after`. Masing-masing memakai bentuk minggu di atas. Tanggal asli tetap berlaku. |
| `DELETE /rooms/{roomId}/simulations/{id}` | Pengelola pemilik simulasi | 204. Hapus pratinjau saat pengguna membatalkan. |
| `POST /rooms/{roomId}/proposals` | Pengelola pemilik simulasi, `{"simulationId":"s1"}` | Saat pengguna memilih simpan, periksa kembali versi dan akses, lalu buat usulan berstatus `pending`. Pengiriman ulang simulasi yang sama merujuk ke usulan yang sama. |

ID dan versi ruang, tenggat, serta simulasi divalidasi pada konteks sesi yang sama. Preview yang kedaluwarsa memerlukan penghitungan ulang. Pengunjung demo memakai kontrak ruang dengan akses khusus ke salinan dataset sesinya. Semua tampilan demo mengambil label “Data simulasi” dari konteks sesi, termasuk setelah reset.

## Kesalahan

Gunakan envelope seperti `{"error":{"code":"invalid_capacity","field":"capacityMinutes"}}`. Gunakan 401 untuk sesi yang dibutuhkan, 403 untuk peran anggota yang mencoba simulasi di ruangnya, 404 untuk sumber di luar ruang atau kepemilikan pemanggil, 409 untuk konflik versi, dan 422 untuk input yang gagal validasi. Ambang privasi menghasilkan 200 dengan `insufficient_data` sehingga UI dapat merender keadaan kosong tanpa mengambil nilai numerik.
