import type { Metadata } from "next";
import AuthShell from "@/features/auth/components/AuthShell";
import DemoAccountNote from "@/features/auth/components/DemoAccountNote";
import SignInForm from "@/features/auth/components/SignInForm";

export const metadata: Metadata = {
  title: "Masuk · CitiCho",
  description: "Masuk ke CitiCho atau coba akun demo berisi data simulasi.",
};

export default function LoginPage() {
  return (
    <AuthShell>
      <SignInForm />
      <DemoAccountNote />
    </AuthShell>
  );
}
