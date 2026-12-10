"use client";

import { PiMoonBold, PiSunBold } from "react-icons/pi";
import { setPreference, usePreferences } from "@/lib/preferences";
import { cn } from "@/lib/utils";

const labels = {
  id: {
    toDark: "Pakai mode gelap",
    toLight: "Pakai mode terang",
    switchLanguage: "Ganti ke bahasa Inggris",
    otherCode: "EN",
  },
  en: {
    toDark: "Use dark mode",
    toLight: "Use light mode",
    switchLanguage: "Switch to Indonesian",
    otherCode: "ID",
  },
} as const;

/**
 * Theme and language switches for the auth pages and the app. They share the
 * stored preference with the landing page, so a choice made there sticks.
 */
export default function PreferenceButtons({ className }: { className?: string }) {
  const { language, theme } = usePreferences();
  const text = labels[language];
  const isDark = theme === "dark";
  const buttonClass =
    "grid size-11 place-items-center rounded-sm border-2 border-transparent text-sm font-extrabold hover:border-foreground active:bg-accent active:text-accent-foreground";

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <button
        type="button"
        className={buttonClass}
        aria-label={isDark ? text.toLight : text.toDark}
        onClick={() => setPreference("theme", isDark ? "light" : "dark")}
      >
        {isDark ? (
          <PiSunBold aria-hidden className="size-5" />
        ) : (
          <PiMoonBold aria-hidden className="size-5" />
        )}
      </button>
      <button
        type="button"
        className={buttonClass}
        aria-label={text.switchLanguage}
        onClick={() => setPreference("language", language === "en" ? "id" : "en")}
      >
        <span aria-hidden>{text.otherCode}</span>
      </button>
    </div>
  );
}
