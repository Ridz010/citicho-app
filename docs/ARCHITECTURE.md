# Arsitektur CitiCho

![Arsitektur CitiCho](images/arsitektur.svg)

Ringkasnya: browser hanya memanggil Server Action dan membaca halaman yang dirender server. Aturan dihitung di lapisan domain murni, dan data dijaga database lewat RLS, trigger, dan fungsi `security definer`. Versi untuk pembaca non-teknis ada di [Alur pengguna](USER_FLOW.md).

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

> **Status 2026-12-11: belum dibangun.** Peta Beban, ruang kelas, dan Simulator Tanggal masih rancangan. Landing page tidak lagi menyebutnya (audit antislop 001, temuan 1 sampai 5).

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

#### 3. Mencoba aplikasi lewat akun demo

Dari landing page (tombol **Coba akun demo** di hero atau **Masuk dengan akun demo** di bagian demo) atau dari halaman Masuk, pengunjung masuk ke akun demo utama (Alya), atau ke Raka atau Nadia untuk mencoba alur dua orang. Isinya lima tenggat contoh, satu roadmap, dan riwayat sesi fokus, semuanya berlabel **Data simulasi**. Pengunjung dapat memakai semua halaman aplikasi. **Reset** di pita kuning mengembalikan data awal untuk semua pengunjung akun itu (lihat bagian akun demo di bawah).

**Fokus review pribadi.** Uji apakah pengguna bisa menemukan cicilan hari ini setelah memasukkan satu tugas, memahami bagian yang belum muat, dan menyesuaikan jadwal ketika waktu tersedia berkurang. Pembagian kapasitas bagi pengguna yang bergabung di beberapa ruang dibahas saat mereview fitur kolaborasi.

### Pembagian tanggung jawab

Halaman App Router menyusun fitur. Komponen presentasi menerima data tampilan dan callback. Saat fitur pertama dibuat, letakkan akses data di modul fitur dan gunakan kontrak yang sama untuk sumber mock maupun API. Komponen Button, ikon, dan animasi tidak menghitung jadwal atau persentase beban.

| Alur | Tanggung jawab |
| --- | --- |
| Tenggat pribadi | Layanan memvalidasi pemilik, estimasi, dan tanggal. Perubahan tenggat atau kapasitas memicu penghitungan ulang jadwal pemilik. |
| Heatmap dan laporan | Layanan agregasi memilih kontributor per ruang dan minggu, memeriksa ambang privasi, lalu menghasilkan respons yang aman untuk disajikan. |
| Simulator | Layanan memverifikasi peran pengelola dan menghitung dua skenario dari satu versi data. Tombol simpan membuat usulan terpisah dari tenggat. |
| Demo | Rancangan awal: salinan seed per sesi. Yang dibangun: tiga akun demo bersama di Supabase (Alya, Raka, Nadia) yang saling berteman; reset mengisi ulang seed akun pemohon dan dunia sosial demo. |

Session, room membership, dan mode demo ditentukan di sisi server sebelum akses data. Respons pribadi dan kolektif menggunakan cache privat atau `no-store`. Cache lintas sesi berisiko menampilkan data lama setelah izin anggota berubah. Pada tahap mock, gunakan fixture simulasi saja.

Model relasional adalah rancangan logis. Implementasi ruang pribadi di bawah memakai Supabase; ruang kolektif masih mengikuti rancangan ini.

## Implementasi ruang pribadi (PHASE 02 sampai 04)

Product Owner memilih Supabase (Postgres + Auth) untuk database dan autentikasi, serta OpenRouter untuk asisten. Model awalnya `openai/gpt-4o-mini`; karena kredit akun OpenRouter habis (respons 402), Product Owner memilih model gratis untuk sementara. Model kini dibaca dari `OPENROUTER_MODEL` (bawaan `nvidia/nemotron-3.5-super-vl:free`) dengan cadangan otomatis lewat parameter `models` OpenRouter, sehingga kembali ke GPT-4o mini cukup dengan mengubah env. Ruang kelas dengan heatmap anonim dan simulator tanggal belum dibangun; kolaborasi kelompok kecil antar akun sudah ada (bagian kolaborasi di bawah).

### Lapisan

| Lapisan | Lokasi | Tanggung jawab | Boleh bergantung pada |
| --- | --- | --- | --- |
| Domain | `features/*/domain*` | Aturan murni: tanggal, Jadwal Cicil, validasi, prompt dan pembersihan jawaban AI. Tanpa I/O, diuji dengan Vitest. | `lib/workload.ts`, zod |
| Server | `features/*/server/` | Akses Supabase (repository), sesi (DAL), client OpenRouter, kuota. Setiap file diawali `import "server-only"`. | Domain, `lib/supabase` |
| Aksi | `features/*/actions.ts` | Server Action: verifikasi sesi, validasi input, panggil server, lalu `revalidatePath`. Satu-satunya pintu masuk dari browser. | Server, domain |
| Tampilan | `features/*/components/`, `components/` | Komponen React. Menerima data siap pakai dan memanggil aksi. Tidak menghitung jadwal sendiri. | Aksi, domain (hanya tipe dan fungsi murni) |
| Rute | `app/` | Menyusun fitur. Halaman yang membaca sesi membungkus kontennya dengan `Suspense`. | Semua di atas |

### Alur satu permintaan

```mermaid
sequenceDiagram
    participant B as Browser
    participant P as proxy.ts
    participant R as Halaman /dashboard
    participant D as DAL (getSessionUser)
    participant S as Supabase (RLS)
    B->>P: GET /dashboard
    P->>S: getClaims() menyegarkan cookie sesi
    alt tidak ada sesi
        P-->>B: redirect /login?next=/dashboard
    else ada sesi
        P->>R: lanjut
        R-->>B: shell statis (sidebar, header, skeleton)
        R->>D: getPlannerSnapshot()
        D->>S: profil, tenggat, kapasitas (sebagai pengguna itu)
        D->>D: buildSchedule() di domain
        R-->>B: stream konten Hari ini
    end
```

Mutasi berjalan lewat Server Action: tombol "Selesai dicicil" memanggil `adjustProgress`, aksi membaca ulang sesi, memvalidasi input dengan zod, memperbarui baris dengan pemeriksaan `version`, lalu `revalidatePath("/dashboard", "layout")` membuat semua halaman aplikasi menghitung ulang jadwal.

### Keamanan

- **Sesi diverifikasi di tiga tempat.** `proxy.ts` hanya menyegarkan cookie dan mengalihkan pengunjung tanpa sesi. Setiap halaman dan setiap Server Action memanggil `requireSessionUser()`, yang memakai `getClaims()` untuk memverifikasi tanda tangan JWT. Database menegakkan Row Level Security.
- **Row Level Security di semua tabel.** Kebijakan `select/insert/update/delete` hanya mengizinkan baris dengan `owner_id = auth.uid()`. Repository tetap menambahkan filter `owner_id` sebagai pagar kedua. Peran `anon` dicabut aksesnya.
- **Kunci rahasia tidak pernah ke browser.** `SUPABASE_SERVICE_ROLE_KEY` dan `OPEN_ROUTER_API_KEY` hanya dibaca di modul `server-only`. Kunci service role dipakai untuk dua tugas: akun demo dan Peta Beban kelompok (lihat bagian kolaborasi).
- **Input divalidasi di server.** Semua aksi memakai skema zod di domain. Database juga memeriksa panjang judul, kelipatan 30 menit, rentang kapasitas, dan hari kerja.
- **Konflik penyuntingan terdeteksi.** Tenggat punya kolom `version` yang dinaikkan trigger. Pembaruan dengan versi lama ditolak dengan kode `conflict`.
- **Redirect setelah login tidak bisa dibajak.** `safeNextPath()` hanya menerima jalur di dalam `/dashboard`.
- **Pesan pendaftaran tidak membocorkan akun.** Email baru dan email terdaftar mendapat jawaban yang sama ("cek kotak masuk").
- **Asisten diperlakukan sebagai sumber tak tepercaya.** Teks pengguna dikirim sebagai pesan user, bukan bagian aturan. Jawaban dibatasi skema JSON, divalidasi ulang dengan zod, dipangkas, dan tanggal di luar rentang dibuang. Asisten hanya mengisi formulir; penyimpanan tetap butuh tombol Simpan. Kuota 20 permintaan per jam per akun dicatat di tabel `ai_requests` sebelum model dipanggil.

- **File tugas tidak disimpan.** `analyzeTaskFile` menerima file lewat `FormData` (batas body Server Action dinaikkan ke 5 MB di `next.config.ts`, file maksimal 4 MB). Jenis file ditentukan dari byte awal, bukan nama atau MIME dari browser; arsip zip hanya diterima bila bernama `.docx`. Teks diekstrak di memori, dipotong 12.000 karakter, dan isi file diberi label data, bukan instruksi.
- **Riwayat dan langkah hanya untuk tugas sendiri.** Kebijakan insert `progress_logs` dan `task_steps` memeriksa bahwa tugas yang dirujuk milik pengguna yang sama, sehingga `deadline_id` milik orang lain tidak bisa disisipkan.

### Snapshot dan modul baru

`getPlannerSnapshot()` membaca profil, tugas, kapasitas, langkah roadmap, dan riwayat progres 56 hari sekali per permintaan, lalu menghitung di domain: kebiasaan (`summarizeHabits`), bobot pribadi, jadwal dengan bobot itu, tanggal target langkah (`dateSteps`), dan catatan kesehatan belajar (`wellbeingAlerts`). Statistik dihitung di komponen dari riwayat yang sama dengan `weekStats`.

| Modul | Isi |
| --- | --- |
| `features/planner/domain/roadmap.ts`, `wellbeing.ts`, `stats.ts` | Aturan roadmap, sesi fokus, kebiasaan, catatan, statistik. |
| `features/assistant/drafts.ts`, `roadmap.ts`, `consult.ts`, `file-kind.ts` | Prompt, skema JSON, dan pembersihan jawaban untuk banyak tugas, roadmap, konsultasi; deteksi jenis file. |
| `features/assistant/server/file-text.ts`, `messages.ts` | Ekstraksi teks file (unpdf, mammoth) dan penyimpanan percakapan. |

### Akun demo

Ruang Demo pada rancangan awal memakai salinan data per pengunjung. Untuk fase ini dipilih **akun demo bersama** (kini tiga akun, agar kolaborasi bisa dicoba) karena permintaan Product Owner adalah akun demo yang bisa dipakai juri, dan anonymous sign-in Supabase belum aktif di proyek.

| Aspek | Perilaku |
| --- | --- |
| Pembuatan | `signInAsDemo` mencoba masuk; bila gagal, server membuat akun terkonfirmasi lewat Admin API dan memulihkan kata sandinya bila pernah diubah. |
| Data awal | Diisi hanya bila akun belum punya tenggat, supaya pengunjung yang baru masuk tidak menghapus percobaan pengunjung lain. Tanggal dihitung relatif terhadap hari ini. |
| Reset | Tombol Reset di pita Data simulasi. Aksi menolak permintaan dari akun selain demo. |
| Database belum siap | Bila seed gagal, sesi langsung ditutup dan halaman Masuk menampilkan pesan, sehingga pengunjung tidak terjebak di halaman error. |
| Risiko | Pengunjung bisa melihat dan mengubah data satu sama lain. Isinya hanya data contoh dan selalu bisa direset. Akun terisolasi per pengunjung tetap masuk roadmap. |

### Bahasa dan tema

Server Component hanya mengirim data. Label dipilih di Client Component lewat `useLanguage()`, pola yang sama dengan landing, sehingga shell halaman tetap statis dan pilihan bahasa di landing terbawa ke aplikasi. Teks dari asisten mengikuti bahasa yang dikirim bersama permintaan.

## Kolaborasi: teman, kelompok, streak bersama

Masukan dosen pembimbing: mahasiswa sering mengerjakan tugas berkelompok. Fitur sosial menghubungkan **akun sungguhan**: pertemanan lewat username, kelompok dengan peran Pemilik dan Anggota, undangan ke teman atau lewat tautan, obrolan realtime, streak kelompok dengan Senggol Teman, Peta Beban kelompok, dan Wrapped Bersama. Jadwal cicilan, Skor Beban, sesi fokus, roadmap, Kanban, streak pribadi, dan Wrapped pribadi tidak diubah, dan tidak ada yang mengubah data atau jadwal pribadi orang lain.

### Penempatan

| Tempat | Isi |
| --- | --- |
| Header aplikasi | Lonceng notifikasi (realtime) dengan jumlah belum dibaca; klik membuka tempat yang relevan. |
| Hari ini, kolom kanan | Senggolan masuk hari ini, kelompok yang paling butuh perhatian dan berapa anggota yang belum berkontribusi, jumlah undangan. Di-stream dalam `Suspense` sendiri. |
| `/dashboard/streak` | Undangan kelompok, permintaan pertemanan, senggolan masuk, daftar kelompok, buat kelompok, cari teman lewat username, daftar teman, perbedaan streak pribadi dan kelompok, aturan. |
| `/dashboard/streak/[id]` | Header kelompok dengan sub-navigasi **Ringkasan · Tugas · Obrolan · Streak · Peta Beban · Anggota · Wrapped · Pengaturan** (sub-rute `tasks`, `chat`, `streak`, `workload`, `members`, `wrapped`, `settings`). |
| `/dashboard/invite/[token]` | Pratinjau undangan tautan dan tombol bergabung dengan pilihan tingkat berbagi. Pengunjung tanpa sesi dialihkan proxy ke Masuk dengan `?next=`; tautan Daftar membawa `next` yang sama. |
| Pengaturan | Username dan preferensi notifikasi sosial. |

### Lapisan dan alur data

| Lapisan | Berkas |
| --- | --- |
| Domain murni (+ uji) | `circle.ts` (aturan hari kelompok, penyelamat, status), `group.ts` (anggota dan kontribusi menjadi streak kelompok), `nudge.ts`, `workload-map.ts` (tingkat berbagi, sebaran kelompok, wawasan), `group-wrapped.ts`, `group-tasks.ts` (validasi, progres, pembagian kerja, izin per bagian, salinan yang tertinggal), `group-task-draft.ts` (prompt, skema JSON, dan pembersihan draf asisten; pembaca tanpa AI) |
| Workload Engine | `features/planner/domain/engine.ts`: `runWorkloadEngine()` adalah satu-satunya jalan dari tugas dan waktu luang ke jadwal, Skor Beban, dan catatan. Hari ini, Jadwal Cicil, Statistik, dan Peta Beban kelompok memanggilnya. |
| Server | `server/repository.ts` (semua query, memetakan error database ke kode), `server/queries.ts` (snapshot per permintaan dengan `cache()`), `server/workload.ts`, `server/progress-hook.ts`, `server/demo-world.ts` |
| Aksi | `features/social/actions.ts`, `task-actions.ts` (Tugas Kelompok), dan `assistant-actions.ts` (asisten Tugas Kelompok, memakai `completeJson`, pembaca file, dan kuota asisten yang sama): setiap input divalidasi zod; aturan dihitung ulang di server |
| UI | `features/social/components/`, Realtime lewat `lib/supabase/client.ts` |

Kontribusi harian setiap anggota dibaca dari `progress_logs` miliknya lewat fungsi `group_contributions()`; streak kelompok lalu dihitung di domain dengan aturan yang sama untuk semua halaman. Setelah sesi fokus atau "Selesai dicicil", `afterProgress()` meminta database menandai hari kelompok lengkap (`mark_group_day_complete()`, yang memeriksa sendiri kontribusi setiap anggota) dan, bila anggota menyalakannya, mengirim kartu progres. Langkah ini tidak pernah menggagalkan penyimpanan progres.

### Keamanan dan privasi

- **Tiga lapis.** Proxy dan `requireSessionUser()` untuk sesi, validasi zod dan aturan domain di setiap Server Action, lalu RLS, trigger, dan fungsi `security definer` di database. Uji SQL [`supabase/tests/collaboration.sql`](../supabase/tests/README.md) menjalankan tiga akun bergantian untuk memeriksa lapis terakhir.
- **Data pribadi tetap milik pemiliknya.** Kebijakan tabel tugas, langkah, progres, dan kapasitas tidak berubah: anggota kelompok tidak bisa membacanya. Yang terlihat dari anggota lain hanya lewat fungsi yang memeriksa keanggotaan: apakah ia berkontribusi hari itu (bagian dari ikut streak), hari kerja dan zona waktunya, dan menit hanya bila ia berbagi (Dasar atau Rinci).
- **Peta Beban kelompok.** Setelah keanggotaan pemanggil diperiksa dengan sesinya sendiri, server membaca masukan beban anggota yang berbagi (tenggat, estimasi, kesulitan, waktu luang, menit lampau; tanpa judul dan catatan) dengan client service role, menjalankan Workload Engine, dan hanya mengirim ringkasan yang diizinkan tingkat berbaginya. Anggota Privat tampil "Belum dibagikan".
- **Peran.** Hanya pemilik yang mengubah nama, membuat tautan, mencabut undangan, mengganti peran (`set_member_role()`), mengeluarkan anggota, menghapus kelompok, dan menulis pengumuman. Kelompok selalu punya paling tidak satu pemilik (trigger `last_owner`). Anggota hanya bisa mengubah kolom berbaginya sendiri (hak kolom).
- **Undangan.** Undangan ke teman hanya untuk teman yang sudah diterima dan belum menjadi anggota; satu undangan terbuka per orang per kelompok. Tautan memakai token acak 32 byte yang hanya ditampilkan sekali; database menyimpan hash SHA-256-nya. Kedaluwarsa 7 hari, bisa dicabut, dan diperiksa ulang saat dipakai.
- **Obrolan.** Hanya anggota yang membaca dan menulis; balasan harus ke pesan di kelompok yang sama. Realtime menerapkan RLS yang sama. Notifikasi hanya ditulis trigger, tidak bisa disisipkan dari browser.
- **Tugas Kelompok tidak menulis ke planner orang lain.** Penulisan ke `deadlines` hanya tiga, semuanya atas tindakan pemilik planner itu sendiri: `claim_group_task_part()` (membuat tugas milik pemanggil), `sync_my_group_task_part()` (pemegang menyamakan salinannya setelah tugas diubah), dan penghapusan salinan yang diminta pemegang saat melepas. Mengubah tugas kelompok tidak pernah mengubah planner pemegang. Progres mengalir lewat trigger dari tugas pribadi ke bagian, tidak sebaliknya. Tautan bagian ke tugas pribadi hanya dikirim ke pemegangnya.
- **Kunci service role** hanya untuk akun demo dan Peta Beban kelompok (lihat `lib/supabase/admin.ts`).

### Realtime

Migrasi menambahkan `group_messages`, `message_reactions`, dan `notifications` ke publikasi `supabase_realtime`. Obrolan mendengar pesan dan reaksi kelompoknya; lonceng mendengar notifikasi pemiliknya dan menyegarkan halaman untuk undangan, permintaan, dan senggolan baru. Bila kanal Realtime tidak tersambung, obrolan memuat halaman terbaru tiap 15 detik dan lonceng tiap menit, jadi fitur tetap berjalan walau lebih lambat.

### Akun demo

Tiga akun demo sungguhan (Alya, Raka, Nadia) dibuat dan diisi oleh `ensureDemoWorld()` dengan client service role. Isinya data contoh berlabel Data simulasi, tetapi tersimpan di tabel yang sama dan melewati aturan yang sama dengan akun biasa. Masuk sebagai salah satu akun hanya membuat dunia demo bila belum ada; Reset mengembalikan data perencanaan akun yang menekan dan seluruh bagian bersama. Pengunjung demo masih bisa saling melihat perubahan.

### Batasan yang tersisa

- `are_friends()` bisa dipanggil akun mana pun untuk dua id apa pun, sehingga keberadaan pertemanan antar dua id yang diketahui bisa ditebak. Id tidak ditampilkan di aplikasi.
- Kontribusi dinilai dengan "hari ini" milik pemanggil; anggota di zona waktu berbeda bisa melihat batas hari bergeser beberapa jam.
- Batas tiga senggolan per hari diperiksa trigger dengan hitungan, bukan kunci; dua senggolan yang tiba pada milidetik yang sama bisa melewatinya satu kali. Satu senggolan per orang per hari dijaga kunci unik.

## Pembaruan 15–16 Desember: kontribusi, tag, direktori, notifikasi

| Bagian | Berkas | Catatan |
| --- | --- | --- |
| Tandai selesai mencatat kerja | `features/planner/actions.ts` (`setTaskStatus`) | Memindah tugas ke Selesai mengisi sisa menit, mencatatnya ke `progress_logs` (sumber `installment`), lalu memanggil `afterProgress()`. Mengembalikan `{previous, filledMinutes}`; Urungkan mengirim `takeBackMinutes`. |
| Kontribusi anggota | `features/social/domain/contribution.ts` (+ uji), `components/ContributionCard.tsx` | Jendela 7 hari dari `group_contributions()` yang sudah ada. Menit anggota Privat bernilai `null` kecuali untuk dirinya sendiri. |
| Tag di obrolan | `domain/mentions.ts` (+ uji), migrasi `20261216000000_chat_mentions.sql`, `GroupChat.tsx` | Aksi memvalidasi tag terhadap anggota; trigger `clean_message_mentions` memangkasnya lagi di database; `on_message_created` mengirim notifikasi `mention` (ikut saklar obrolan) dan notifikasi obrolan biasa ke yang lain. |
| Daftar pengguna | `server/repository.ts` (`listDirectory`), `server/queries.ts`, aksi `browseUsers` | Membaca view `public_profiles` (id, username, nama), 12 per halaman, tanpa teman dan permintaan tertunda. |
| Penjaga angka 0 | `shareProgressCard` (`nothing_to_share`), `createGroupWrapped` (`nothing_to_wrap`, `wrappedIsEmpty`) | Tombol di UI nonaktif, dan server tetap menolak. |
| Hapus notifikasi | aksi `removeNotifications`, `deleteNotifications` di repository, `NotificationBell.tsx` | Tanpa migrasi baru: kebijakan `notifications: recipient deletes` sudah ada sejak migrasi 4. Query selalu memfilter `recipient_id` milik sesi, dan RLS menolak sisanya. |
| Panduan publik dan bantuan | `app/panduan/`, `PublicGuide.tsx`, `HelpTip.tsx`, `help-content.ts` | `/panduan` dirender statis. HelpTip adalah popover yang ditutup dengan Esc atau klik di luar. |
| Landing "Bersama" | `features/landing/sections/TogetherSection.tsx`, `illustrations/TogetherDrawings.tsx` | Animasi GSAP dengan `gsap.matchMedia()` dan `motionQuery.full`. |

Tidak ada rumus beban baru. Peta Beban, kontribusi, dan Wrapped tetap membaca Workload Engine dan `progress_logs` yang sama.
