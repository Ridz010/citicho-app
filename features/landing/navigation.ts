export const navigationTopics = [
  {
    id: "cara-kerja",
    label: "Cara Kerja",
    link: "Mulai dari satu tugas",
    color: "var(--background)",
    description:
      "Tentukan tugas, tenggat, dan perkiraan durasinya. Dengan waktu yang tersedia minggu ini, kamu bisa merencanakan bagian yang ingin dicicil hari ini.",
  },
  {
    id: "manfaat",
    label: "Manfaat",
    link: "Lebih siap menghadapi tenggat",
    color: "var(--accent)",
    description:
      "Kenali beban sebelum tenggat menumpuk, bagi pekerjaan sesuai kapasitasmu, dan temukan waktu yang lebih tepat untuk menyelesaikannya, sendiri maupun bersama.",
  },
  {
    id: "fitur",
    label: "Fitur",
    link: "Kenali Jadwal Cicil",
    color: "var(--comfortable)",
    description:
      "Jadwal Cicil dirancang untuk memperlihatkan tugas, durasi per hari, dan pekerjaan yang masih perlu mendapat waktu.",
  },
  {
    id: "faq",
    label: "FAQ",
    link: "Bisa dipakai sendiri?",
    color: "var(--surface)",
    description:
      "Ya. Kamu bisa merencanakan tugas pribadi sejak tenggat pertama. Ruang bersama tersedia sebagai pilihan ketika kamu ingin merencanakan beban dengan tim.",
  },
];

export const accountEntry = {
  id: "faq-akun",
  label: "Masuk / Daftar",
  description:
    "Akses akun sedang disiapkan. Untuk sekarang, kamu bisa menjelajahi cara kerja CitiCho melalui menu.",
};

const englishTopics: Record<
  string,
  { label: string; link: string; description: string }
> = {
  "cara-kerja": {
    label: "How it works",
    link: "Start with one task",
    description:
      "Add a task, its deadline and an estimate. Use the time you have this week to decide what to work on today.",
  },
  manfaat: {
    label: "Benefits",
    link: "Get ahead of deadlines",
    description:
      "Spot busy weeks early, share work according to capacity and find time to finish it, on your own or together.",
  },
  fitur: {
    label: "Features",
    link: "Explore your schedule",
    description:
      "Your schedule shows each task, how much time to spend each day and what still needs a time slot.",
  },
  faq: {
    label: "FAQ",
    link: "Can I use it on my own?",
    description:
      "Yes. You can plan your own work from your first deadline. Shared rooms are optional when you want to plan with a team.",
  },
};

export function getNavigation(language: "id" | "en") {
  if (language === "id")
    return { topics: navigationTopics, account: accountEntry };
  return {
    topics: navigationTopics.map((topic) => ({
      ...topic,
      ...englishTopics[topic.id],
    })),
    account: {
      id: accountEntry.id,
      label: "Log in / Sign up",
      description:
        "Account access is coming soon. In the meantime, explore how CitiCho works through the menu.",
    },
  };
}
