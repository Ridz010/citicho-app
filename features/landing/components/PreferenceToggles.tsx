"use client";

import { PiMoonBold, PiSunBold } from "react-icons/pi";
import type { NavigationContent } from "../content/navigation";
import { setPreference, usePreferences } from "@/lib/preferences";

export default function PreferenceToggles({
  content,
}: {
  content: NavigationContent;
}) {
  const { language, theme } = usePreferences();
  const isDark = theme === "dark";

  return (
    <>
      <button
        type="button"
        className="preference-toggle"
        aria-label={isDark ? content.toLightTheme : content.toDarkTheme}
        onClick={() => setPreference("theme", isDark ? "light" : "dark")}
      >
        {isDark ? <PiSunBold aria-hidden /> : <PiMoonBold aria-hidden />}
      </button>
      <button
        type="button"
        className="preference-toggle"
        aria-label={content.switchLanguage}
        onClick={() =>
          setPreference("language", language === "en" ? "id" : "en")
        }
      >
        <span aria-hidden>{content.otherLanguageCode}</span>
      </button>
    </>
  );
}
