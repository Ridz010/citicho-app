"use client";

import Image from "next/image";
import { useSyncExternalStore, type CSSProperties } from "react";
import CardNav from "@/components/CardNav";
import { PiMoonBold, PiSunBold } from "react-icons/pi";
import { getNavigation } from "./navigation";
import { setPreference, usePreferences } from "./preferences";
import "./navbar.css";

const theme = {
  "--cn-panel": "var(--surface)",
  "--cn-text": "var(--foreground)",
  "--cn-ring": "var(--ring)",
  "--cn-shadow": "3px 3px 0 var(--foreground)",
  "--cn-radius": "12px",
  "--cn-hover": "var(--background)",
  "--cn-logo": "40px",
  "--cn-cta": "var(--secondary)",
  "--cn-cta-ink": "var(--secondary-foreground)",
  "--cn-cta-shadow": "2px 2px 0 var(--foreground)",
} as CSSProperties;

function subscribeToHash(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}

export default function LandingNav() {
  const { language, theme: mode } = usePreferences();
  const en = language === "en";
  const { topics, account } = getNavigation(language);
  const items = topics.map((topic) => ({
    label: topic.label,
    bgColor: topic.color,
    textColor:
      topic.id === "manfaat" || topic.id === "fitur"
        ? "var(--midnight-mirage)"
        : "var(--foreground)",
    links: [{ label: topic.link, href: `#${topic.id}` }],
  }));
  const currentHref = useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash || "#beranda",
    () => "#beranda",
  );

  return (
    <header className="px-4 pt-4 sm:px-8 sm:pt-8">
      <CardNav
        className="landing-nav"
        ariaLabel={en ? "Main navigation" : "Navigasi utama"}
        closeLabel={en ? "Close" : "Tutup"}
        logo={<Image src="/citicho-logo.svg" alt="" width={120} height={40} />}
        logoAlt={en ? "CitiCho · Home" : "CitiCho · Beranda"}
        logoHref="#beranda"
        currentHref={currentHref}
        items={items}
        controls={
          <>
            <button
              type="button"
              className="nav-pref"
              aria-label={en ? "Dark mode" : "Mode gelap"}
              aria-pressed={mode === "dark"}
              onClick={() =>
                setPreference("theme", mode === "dark" ? "light" : "dark")
              }
            >
              {mode === "dark" ? (
                <PiSunBold aria-hidden />
              ) : (
                <PiMoonBold aria-hidden />
              )}
            </button>
            <button
              type="button"
              className="nav-pref"
              aria-label={
                en ? "Switch to Indonesian" : "Ganti ke bahasa Inggris"
              }
              onClick={() => setPreference("language", en ? "id" : "en")}
            >
              {en ? "ID" : "EN"}
            </button>
          </>
        }
        cta={{ label: account.label, href: `#${account.id}` }}
        theme="light"
        surface="solid"
        intro={false}
        maxWidth={1080}
        cardHeight={100}
        style={theme}
      />
    </header>
  );
}
