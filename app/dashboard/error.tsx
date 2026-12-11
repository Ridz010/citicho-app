"use client";

import { useEffect } from "react";
import { PiArrowClockwiseBold } from "react-icons/pi";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/preferences";

const text = {
  id: {
    title: "Jadwalmu belum bisa dimuat.",
    body: "Koneksi ke database terputus atau tabelnya belum dibuat. Kalau kamu pemilik proyek ini, pastikan migrasi Supabase sudah dijalankan.",
    retry: "Coba muat lagi",
  },
  en: {
    title: "Your plan could not be loaded.",
    body: "The database connection dropped or its tables do not exist yet. If you own this project, make sure the Supabase migration has run.",
    retry: "Try loading again",
  },
};

export default function DashboardError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const content = text[useLanguage()];

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="app-page">
      <div className="paper-sheet grid max-w-xl justify-items-start gap-3" role="alert">
        <h1 className="sheet-title text-2xl">{content.title}</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">{content.body}</p>
        <Button type="button" size="lg" className="h-11" onClick={() => retry()}>
          <PiArrowClockwiseBold aria-hidden />
          {content.retry}
        </Button>
      </div>
    </div>
  );
}
