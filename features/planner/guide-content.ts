import type { Language } from "@/lib/preferences";
import { routes } from "@/lib/routes";

export interface GuideSection {
  id: string;
  title: string;
  paragraphs: string[];
  points?: string[];
  link?: { href: string; label: string };
}

export interface GuideContent {
  title: string;
  emphasis: string;
  intro: string;
  tocLabel: string;
  flowTitle: string;
  flow: { title: string; body: string }[];
  sections: GuideSection[];
}

export const guideContent: Record<Language, GuideContent> = {
  id: {
    title: "Cara kerja",
    emphasis: "CitiCho",
    intro: "CitiCho memecah tugas kuliah jadi cicilan 30 menit di hari-hari sebelum tenggat, tanpa melewati jam senggangmu. Halaman ini menjelaskan aturan di balik setiap angka.",
    tocLabel: "Isi panduan",
    flowTitle: "Alur pemakaian",
    flow: [
      { title: "Isi jam senggang", body: "Di Pengaturan, tulis berapa jam seminggu kamu bisa belajar dan hari apa saja." },
      { title: "Tambah tugas", body: "Satu per satu, beberapa sekaligus, atau dari file tugas. Isi tenggat, perkiraan jam, dan tingkat kesulitan." },
      { title: "Ikuti jadwal cicil", body: "Halaman Hari ini menunjukkan bagian tugas yang perlu dikerjakan hari ini." },
      { title: "Kerjakan dengan sesi fokus", body: "Tekan Mulai fokus. Timer membagi kerja dan jeda, lalu kamu menilai seberapa berat sesinya." },
      { title: "Tandai selesai", body: "Tekan Selesai dicicil setelah tiap cicilan, atau Tandai selesai saat tugasnya beres. Menitnya tercatat sebagai kontribusimu hari ini." },
      { title: "Lihat hasilnya", body: "Statistik mingguan merangkum jam kerja, tugas selesai, dan kebiasaanmu. Wrapped merangkumnya jadi kartu yang bisa dibagikan." },
      { title: "Ajak teman (opsional)", body: "Di Streak bersama, tambah teman, buat kelompok, lalu bagi tugas kelompok jadi bagian yang diambil tiap anggota." },
    ],
    sections: [
      {
        id: "jadwal",
        title: "Bagaimana jadwal dibuat",
        paragraphs: [
          "Setiap tugas yang belum selesai diurutkan berdasarkan tenggat paling dekat. Kalau tenggatnya sama, tugas yang lebih sulit didahulukan.",
          "Sisa jam tiap tugas dipotong jadi slot 30 menit lalu diisikan ke hari kerja mulai hari ini sampai sehari sebelum tenggat, mengikuti jam senggang harian. Jadwal tidak pernah melebihi jam senggangmu: kalau tidak muat, sisanya muncul di daftar Belum muat di jadwal beserta alasannya.",
        ],
        link: { href: routes.schedule, label: "Buka Jadwal Cicil" },
      },
      {
        id: "skor",
        title: "Skor beban",
        paragraphs: [
          "Skor beban membandingkan jam terjadwal dengan jam senggang, dengan jam tugas sulit dihitung lebih berat. Bobot awalnya: sangat ringan 0,8, ringan 0,9, sedang 1, sulit 1,2, sangat sulit 1,4.",
        ],
        points: ["Sampai 70: aman.", "71 sampai 100: padat.", "Di atas 100: terlalu berat, ada yang perlu digeser."],
        link: { href: routes.dashboard, label: "Lihat skor hari ini" },
      },
      {
        id: "prioritas",
        title: "Prioritas dan papan tugas",
        paragraphs: [
          "Prioritas tinggi kalau tenggat sudah lewat, tinggal 3 hari, atau tugasnya sulit dan tenggatnya dalam seminggu. Prioritas sedang kalau tenggat dalam seminggu atau tugasnya sulit.",
          "Papan tugas punya tiga kolom: Belum mulai, Dikerjakan, Selesai. Kartu pindah sendiri saat kamu mencatat cicilan pertama dan terakhir, dan bisa juga digeser manual.",
          "Memindahkan tugas ke Selesai berarti tugasnya tuntas: sisa jamnya dicatat sebagai kerja hari ini, sehingga ikut terhitung di streak, kontribusi kelompok, dan Wrapped. Salah tekan? Pilih Urungkan di pemberitahuan dan menit itu ditarik kembali.",
        ],
        link: { href: routes.deadlines, label: "Buka papan tugas" },
      },
      {
        id: "asisten",
        title: "Apa yang dikerjakan asisten",
        paragraphs: [
          "Asisten memakai model AI gratis lewat OpenRouter. Ia hanya membantu mengisi dan menyarankan; tidak ada yang tersimpan tanpa kamu tekan simpan, kecuali roadmap yang kamu minta dan percakapan konsultasi.",
        ],
        points: [
          "Satu kalimat jadi formulir tugas yang terisi.",
          "Daftar tugas atau file (PDF, Word, teks, foto) jadi beberapa draf tugas, lengkap dengan tenggat, jam, dan alasan tingkat kesulitannya. File dibaca lalu dibuang, tidak disimpan.",
          "Roadmap: satu tugas dipecah jadi langkah kecil yang tanggalnya diambil dari jadwal cicilan.",
          "Saran mingguan dan konsultasi yang membaca tugas, skor beban, dan kebiasaanmu.",
          "Batasnya 20 permintaan per jam. Model gratis kadang ramai; tunggu sebentar lalu coba lagi. Jawaban AI bisa keliru, jadi periksa dulu.",
        ],
        link: { href: routes.assistant, label: "Tanya asisten" },
      },
      {
        id: "fokus",
        title: "Sesi fokus dan belajar dari kebiasaan",
        paragraphs: [
          "Sesi fokus membagi cicilan hari ini menjadi blok kerja (bawaan 30 menit) dengan jeda (bawaan 5 menit). Tiap empat blok ada jeda panjang tiga kali lipat. Panjangnya bisa diubah di Pengaturan.",
          "Di akhir sesi kamu memberi rating 1 sampai 5. Setelah ada paling tidak 3 rating untuk satu tingkat kesulitan, bobot tingkat itu di skor beban disesuaikan: tiap selisih satu poin antara rasa berat dan tingkat kesulitan mengubah bobotnya 10%, dibatasi antara 0,5 dan 2.",
        ],
        link: { href: routes.stats, label: "Lihat kebiasaanmu" },
      },
      {
        id: "wellbeing",
        title: "Catatan kesehatan belajar",
        paragraphs: ["Halaman Hari ini menampilkan catatan saat ada tanda beban berlebih, masing-masing dengan satu hal yang bisa dilakukan:"],
        points: [
          "Hari ini atau salah satu dari dua minggu ke depan skornya di atas 100.",
          "Ada kerja yang tidak muat di jadwal.",
          "Tiga hari atau lebih berturut-turut dengan skor 90 ke atas.",
          "Rating sesi fokus 7 hari terakhir naik paling tidak 0,75 dibanding 7 hari sebelumnya.",
          "Tidak ada hari istirahat dalam seminggu.",
        ],
      },
      {
        id: "angka",
        title: "Arti angka dan peta",
        paragraphs: ["Ringkasan arti setiap angka yang muncul di dashboard:"],
        points: [
          "Skor Beban (0–100+): persen jam senggang yang terisi tugas, dengan tugas sulit dihitung lebih berat. Hijau sampai 70 (lega), kuning 71–100 (padat), biru tua di atas 100 (overload).",
          "Sisa jam: perkiraan jam dikurangi jam yang sudah kamu tandai selesai.",
          "Streak pribadi: hari kerja berturut-turut dengan minimal 30 menit kerja. Hari libur tidak memutus streak.",
          "Streak bersama: bertambah satu saat semua anggota kelompok bekerja minimal 30 menit di hari itu.",
          "Kontribusi: menit kerja dan hari aktif tiap anggota dalam 7 hari terakhir, plus bagian tugas kelompok yang ia selesaikan.",
          "Pembagian tugas: jam tugas kelompok yang dipegang tiap anggota. Bagian hijau sudah selesai, kuning masih dikerjakan.",
          "Peta Beban kelompok: satu baris per anggota, satu kolom per minggu, berisi Skor Beban masing-masing. Kotak “Tertutup” berarti anggota itu tidak membagikannya.",
        ],
      },
      {
        id: "bersama",
        title: "Streak bersama dan kelompok",
        paragraphs: [
          "Tambah teman dengan memilih dari daftar pengguna atau mengetik username. Setelah permintaan diterima, buat kelompok dan undang teman, atau bagikan tautan undangan (khusus pemilik).",
          "Bergabung tidak membagikan tugas, catatan, atau jadwalmu. Kamu memilih sendiri tingkat Peta Beban yang terlihat (tertutup, ringkas, rinci), dan berbagi progres otomatis ke obrolan bawaannya mati.",
        ],
        points: [
          "Senggol Teman: kirim pesan penyemangat ke anggota yang belum bekerja hari ini, maksimal 3 kali sehari.",
          "Obrolan: tag satu anggota dengan @nama, atau @semua untuk semua anggota. Yang ditag mendapat notifikasi.",
          "Bagikan progres: kartu berisi menit hari ini atau streak pribadi. Tombolnya nonaktif selama angkanya masih 0.",
          "Wrapped Bersama: rekap rentang tanggal pilihanmu. Tidak bisa dibuat selama kontribusinya 0j 0m.",
        ],
        link: { href: routes.social, label: "Buka Streak bersama" },
      },
      {
        id: "tugas-kelompok",
        title: "Tugas Kelompok",
        paragraphs: [
          "Pembuat tugas menulis judul, tenggat, dan bagian-bagiannya, atau meminta AI memecahnya dari kalimat atau file. Setiap anggota mengambil sendiri bagiannya; tidak ada yang bisa memasukkan tugas ke planner orang lain.",
          "Bagian yang diambil menjadi tugas biasa di planner pribadimu, lengkap dengan jadwal cicil dan Skor Beban. Saat kamu mencicil atau menandainya selesai, kemajuan bagian itu ikut berubah di kelompok dan kontribusimu langsung tercatat.",
        ],
        link: { href: routes.social, label: "Lihat kelompokmu" },
      },
      {
        id: "data",
        title: "Data dan akun demo",
        paragraphs: [
          "Tugas, riwayat, dan percakapanmu hanya bisa dibaca akunmu sendiri. Akun demo dipakai bersama pengunjung lain, jadi jangan menulis hal pribadi di sana; tombol di pita kuning mengembalikan datanya ke contoh awal.",
        ],
        link: { href: routes.settings, label: "Buka Pengaturan" },
      },
    ],
  },
  en: {
    title: "How",
    emphasis: "CitiCho works",
    intro: "CitiCho splits coursework into 30-minute installments on the days before each due date, without going past your free hours. This page explains the rules behind every number.",
    tocLabel: "Guide contents",
    flowTitle: "How to use it",
    flow: [
      { title: "Set your free hours", body: "In Settings, write how many hours a week you can study and on which days." },
      { title: "Add tasks", body: "One at a time, several at once, or from an assignment file. Give the due date, estimated hours and difficulty." },
      { title: "Follow the installment plan", body: "The Today page shows the part of each task to do today." },
      { title: "Work in focus sessions", body: "Press Start focus. The timer splits work and breaks, then you rate how heavy it felt." },
      { title: "Mark it done", body: "Press Done for today after each installment, or Mark as done when the task is finished. The minutes count as your contribution today." },
      { title: "See the results", body: "Weekly statistics sum up hours worked, tasks finished and your habits. Wrapped turns them into a card you can share." },
      { title: "Bring friends (optional)", body: "In Shared streaks, add friends, make a group, and split group tasks into parts each member takes." },
    ],
    sections: [
      {
        id: "plan",
        title: "How the plan is made",
        paragraphs: [
          "Every unfinished task is sorted by the nearest due date. When due dates are equal, the harder task goes first.",
          "The hours left on each task are cut into 30-minute slots and placed on work days from today until the day before the due date, following your daily free hours. The plan never goes past your free hours: what does not fit shows up under Not in the plan yet, with the reason.",
        ],
        link: { href: routes.schedule, label: "Open the installment plan" },
      },
      {
        id: "score",
        title: "Workload score",
        paragraphs: [
          "The workload score compares planned hours with free hours, counting hard tasks heavier. Starting weights: very light 0.8, light 0.9, average 1, hard 1.2, very hard 1.4.",
        ],
        points: ["Up to 70: comfortable.", "71 to 100: busy.", "Above 100: too heavy, something needs to move."],
        link: { href: routes.dashboard, label: "See today's score" },
      },
      {
        id: "priority",
        title: "Priority and the task board",
        paragraphs: [
          "Priority is high when a task is overdue, due within 3 days, or hard and due within a week. It is medium when due within a week or hard.",
          "The task board has three columns: Not started, In progress, Done. Cards move on their own when you record the first and the last installment, and you can move them by hand.",
          "Moving a task to Done means it is finished: the hours left are recorded as work today, so they count for your streak, group contribution and Wrapped. Pressed it by mistake? Choose Undo in the notice and those minutes are taken back.",
        ],
        link: { href: routes.deadlines, label: "Open the task board" },
      },
      {
        id: "assistant",
        title: "What the assistant does",
        paragraphs: [
          "The assistant uses a free AI model through OpenRouter. It only fills in and suggests; nothing is saved until you press save, except a roadmap you ask for and the consultation conversation.",
        ],
        points: [
          "One sentence becomes a filled-in task form.",
          "A task list or a file (PDF, Word, text, photo) becomes several task drafts, with due dates, hours and the reason for each difficulty. Files are read and discarded, never stored.",
          "Roadmap: one task becomes small steps dated from the installment plan.",
          "Weekly advice and a consultation that read your tasks, workload score and habits.",
          "The limit is 20 requests an hour. Free models are sometimes busy; wait a moment and try again. AI answers can be wrong, so check them.",
        ],
        link: { href: routes.assistant, label: "Ask the assistant" },
      },
      {
        id: "focus",
        title: "Focus sessions and learning from habits",
        paragraphs: [
          "A focus session splits today's installment into work blocks (30 minutes by default) with breaks (5 minutes by default). Every fourth break is three times as long. You can change both in Settings.",
          "At the end you rate the session from 1 to 5. Once a difficulty has at least 3 ratings, its weight in the workload score adjusts: each point of difference between how heavy it felt and its difficulty changes the weight by 10%, kept between 0.5 and 2.",
        ],
        link: { href: routes.stats, label: "See your habits" },
      },
      {
        id: "wellbeing",
        title: "Wellbeing notes",
        paragraphs: ["The Today page shows a note when there are signs of overload, each with one thing you can do:"],
        points: [
          "Today, or one of the next two weeks, scores above 100.",
          "Some work does not fit in the plan.",
          "Three or more days in a row score 90 or more.",
          "Focus-session ratings over the last 7 days rose by at least 0.75 against the 7 days before.",
          "There is no rest day in the week.",
        ],
      },
      {
        id: "numbers",
        title: "What the numbers and maps mean",
        paragraphs: ["A short key to every number in the dashboard:"],
        points: [
          "Workload Score (0–100+): the percent of your free hours filled with tasks, with hard tasks counted heavier. Green up to 70 (comfortable), yellow 71–100 (busy), dark blue above 100 (overload).",
          "Hours left: the estimate minus the hours you marked done.",
          "Personal streak: work days in a row with at least 30 minutes of work. Days off do not break it.",
          "Shared streak: grows by one when every group member works at least 30 minutes that day.",
          "Contribution: each member's worked minutes and active days over the last 7 days, plus the group task parts they finished.",
          "Task split: the hours of group work each member holds. The green part is done, the yellow part is still in progress.",
          "Group workload map: one row per member, one column per week, with each member's Workload Score. “Hidden” means that member does not share it.",
        ],
      },
      {
        id: "together",
        title: "Shared streaks and groups",
        paragraphs: [
          "Add friends by picking from the list of users or typing a username. Once they accept, create a group and invite them, or share an invite link (owners only).",
          "Joining shares none of your tasks, notes or schedule. You choose how much of your workload map others see (hidden, summary, detailed), and automatic progress cards in the chat are off by default.",
        ],
        points: [
          "Nudges: send a friendly message to a member who has not worked today, up to 3 a day.",
          "Chat: tag one member with @name, or @everyone for all members. Tagged members are notified.",
          "Share progress: a card with today's minutes or your personal streak. The button is disabled while the number is 0.",
          "Shared Wrapped: a recap of a date range you choose. It cannot be made while the contribution is 0h 0m.",
        ],
        link: { href: routes.social, label: "Open Shared streaks" },
      },
      {
        id: "group-tasks",
        title: "Group tasks",
        paragraphs: [
          "The creator writes the title, due date and parts, or asks the AI to split it from a sentence or a file. Every member takes their own part; nobody can put a task into someone else's planner.",
          "A part you take becomes an ordinary task in your own planner, with its installment plan and Workload Score. As you work on it or mark it done, the part's progress changes in the group and your contribution is recorded right away.",
        ],
        link: { href: routes.social, label: "See your groups" },
      },
      {
        id: "data",
        title: "Your data and the demo account",
        paragraphs: [
          "Your tasks, history and conversation can only be read by your own account. The demo account is shared with other visitors, so do not write anything private there; the button on the yellow tape resets it to the sample data.",
        ],
        link: { href: routes.settings, label: "Open Settings" },
      },
    ],
  },
};
