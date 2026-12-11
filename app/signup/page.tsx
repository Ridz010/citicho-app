import type { Metadata } from "next";
import AuthShell from "@/features/auth/components/AuthShell";
import DemoAccountNote from "@/features/auth/components/DemoAccountNote";
import SignUpForm from "@/features/auth/components/SignUpForm";

export const metadata: Metadata = {
  title: "Daftar · CitiCho",
  description: "Buat akun CitiCho untuk menyimpan tenggat dan jadwal cicilmu.",
};

export default function SignUpPage() {
  return (
    <AuthShell>
      <SignUpForm />
      <DemoAccountNote />
    </AuthShell>
  );
}
