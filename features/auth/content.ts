import type { Language } from "@/lib/preferences";

type Localized<Content> = Record<Language, Content>;

export interface AuthContent {
  backHome: string;
  signIn: {
    title: string;
    emphasis: string;
    intro: string;
    submit: string;
    pending: string;
    switchPrompt: string;
    switchAction: string;
  };
  signUp: {
    title: string;
    emphasis: string;
    intro: string;
    submit: string;
    pending: string;
    switchPrompt: string;
    switchAction: string;
    checkEmailTitle: string;
    checkEmailBody: (email: string) => string;
    passwordHint: string;
  };
  fields: {
    username: string;
    usernameHint: string;
    displayName: string;
    email: string;
    password: string;
    showPassword: string;
    hidePassword: string;
  };
  demo: {
    accounts: string;
    pickHint: string;
    as: (name: string) => string;
    tag: string;
    title: string;
    body: string;
    emailLabel: string;
    passwordLabel: string;
    copy: (what: string) => string;
    copied: string;
    submit: string;
    pending: string;
  };
  errors: Record<string, string>;
  fieldErrors: Record<string, string>;
}

export const authContent: Localized<AuthContent> = {
  id: {
    backHome: "Kembali ke beranda",
    signIn: {
      title: "Masuk dan",
      emphasis: "cicil.",
      intro: "Lanjutkan dari jadwal yang kemarin kamu susun.",
      submit: "Masuk ke CitiCho",
      pending: "Memeriksa akun…",
      switchPrompt: "Belum punya akun?",
      switchAction: "Daftar gratis",
    },
    signUp: {
      title: "Satu akun,",
      emphasis: "semua tenggat.",
      intro:
        "Kumpulkan tenggat di satu tempat dan lihat bagian yang bisa dicicil hari ini.",
      submit: "Buat akun",
      pending: "Membuat akun…",
      switchPrompt: "Sudah punya akun?",
      switchAction: "Masuk",
      checkEmailTitle: "Cek kotak masukmu",
      checkEmailBody: (email) =>
        `Kami mengirim tautan konfirmasi ke ${email}. Buka tautannya, lalu kamu langsung masuk ke jadwalmu.`,
      passwordHint: "Minimal 8 karakter.",
    },
    fields: {
      username: "Username",
      usernameHint: "3 sampai 20 huruf kecil, angka, atau garis bawah. Teman mencarimu dengan ini.",
      displayName: "Nama panggilan",
      email: "Email",
      password: "Kata sandi",
      showPassword: "Tampilkan kata sandi",
      hidePassword: "Sembunyikan kata sandi",
    },
    demo: {
      accounts: "Tiga akun demo",
      pickHint: "Masuk sebagai akun berbeda di jendela lain (atau mode penyamaran) untuk mencoba pertemanan, chat, dan streak bersama antarakun.",
      as: (name) => `Masuk sebagai ${name}`,
      tag: "Akun demo",
      title: "Mau lihat dulu?",
      body: "Masuk ke akun bersama berisi lima tenggat contoh berlabel Data simulasi. Pengunjung lain memakai akun yang sama, jadi isinya bisa berubah. Tombol Reset di pita kuning mengembalikan data awal.",
      emailLabel: "Email",
      passwordLabel: "Kata sandi",
      copy: (what) => `Salin ${what.toLowerCase()}`,
      copied: "Tersalin",
      submit: "Masuk dengan akun demo",
      pending: "Menyiapkan demo…",
    },
    errors: {
      invalid_input: "Periksa lagi isian yang ditandai.",
      invalid_credentials: "Email atau kata sandi tidak cocok.",
      email_not_confirmed:
        "Email ini belum dikonfirmasi. Buka tautan yang kami kirim ke kotak masukmu.",
      rate_limited:
        "Terlalu banyak percobaan dalam waktu singkat. Coba lagi beberapa menit lagi.",
      auth_unavailable:
        "Layanan akun sedang tidak bisa dihubungi. Coba lagi sebentar lagi.",
      demo_unavailable:
        "Akun demo belum bisa disiapkan. Pastikan kunci server Supabase sudah diisi.",
      database_unavailable:
        "Database belum siap. Jalankan migrasi Supabase terlebih dahulu.",
      link_invalid:
        "Tautan konfirmasi sudah kedaluwarsa atau pernah dipakai. Masuk, atau daftar ulang untuk meminta tautan baru.",
    },
    fieldErrors: {
      required: "Wajib diisi.",
      invalid_email: "Format email belum benar.",
      password_short: "Kata sandi minimal 8 karakter.",
      password_weak: "Kata sandi terlalu mudah ditebak. Tambahkan angka atau simbol.",
      too_long: "Terlalu panjang.",
      invalid_username: "Pakai 3 sampai 20 huruf kecil, angka, atau garis bawah.",
    },
  },
  en: {
    backHome: "Back to home",
    signIn: {
      title: "Sign in and",
      emphasis: "chip away.",
      intro: "Pick up the plan you put together yesterday.",
      submit: "Sign in to CitiCho",
      pending: "Checking your account…",
      switchPrompt: "No account yet?",
      switchAction: "Sign up for free",
    },
    signUp: {
      title: "One account,",
      emphasis: "every deadline.",
      intro:
        "Keep your deadlines in one place and see what you can chip away at today.",
      submit: "Create account",
      pending: "Creating your account…",
      switchPrompt: "Already have an account?",
      switchAction: "Sign in",
      checkEmailTitle: "Check your inbox",
      checkEmailBody: (email) =>
        `We sent a confirmation link to ${email}. Open it and you will land straight on your plan.`,
      passwordHint: "At least 8 characters.",
    },
    fields: {
      username: "Username",
      usernameHint: "3 to 20 lowercase letters, digits or underscores. Friends find you with it.",
      displayName: "Nickname",
      email: "Email",
      password: "Password",
      showPassword: "Show password",
      hidePassword: "Hide password",
    },
    demo: {
      accounts: "Three demo accounts",
      pickHint: "Sign in as a different account in another window (or a private window) to try friends, chat and shared streaks between accounts.",
      as: (name) => `Sign in as ${name}`,
      tag: "Demo account",
      title: "Want a look first?",
      body: "Sign in to a shared account with five sample deadlines labelled Simulated data. Other visitors use the same account, so its contents may change. The Reset button on the yellow strip restores the starting data.",
      emailLabel: "Email",
      passwordLabel: "Password",
      copy: (what) => `Copy ${what.toLowerCase()}`,
      copied: "Copied",
      submit: "Sign in with the demo account",
      pending: "Preparing the demo…",
    },
    errors: {
      invalid_input: "Check the highlighted fields.",
      invalid_credentials: "That email and password do not match.",
      email_not_confirmed:
        "This email is not confirmed yet. Open the link we sent to your inbox.",
      rate_limited: "Too many attempts in a short time. Try again in a few minutes.",
      auth_unavailable: "The account service cannot be reached. Try again shortly.",
      demo_unavailable:
        "The demo account could not be prepared. Make sure the Supabase server key is set.",
      database_unavailable:
        "The database is not ready. Run the Supabase migration first.",
      link_invalid:
        "That confirmation link has expired or was already used. Sign in, or sign up again for a new link.",
    },
    fieldErrors: {
      required: "Required.",
      invalid_email: "That email does not look right.",
      password_short: "Use at least 8 characters.",
      password_weak: "That password is too easy to guess. Add numbers or symbols.",
      too_long: "Too long.",
      invalid_username: "Use 3 to 20 lowercase letters, digits or underscores.",
    },
  },
};
