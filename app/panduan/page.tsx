import type { Metadata } from "next";
import PublicGuide from "@/features/planner/components/PublicGuide";
import "@/features/planner/components/planner.css";

export const metadata: Metadata = {
  title: "Panduan memakai CitiCho",
  description: "Langkah demi langkah memakai dashboard CitiCho: tugas, jadwal cicil, Skor Beban, sesi fokus, streak bersama, dan Tugas Kelompok.",
};

/** Public: the same guide as in the dashboard, readable before signing up. */
export default function PublicGuidePage() {
  return <PublicGuide />;
}
