import { useSyncExternalStore } from "react";

export type Language = "id" | "en";
export type Theme = "light" | "dark";
type PreferenceKey = "language" | "theme";

const preferenceChangeEvent = "citicho-preference-change";

function subscribeToPreferences(onChange: () => void) {
  window.addEventListener(preferenceChangeEvent, onChange);
  return () => window.removeEventListener(preferenceChangeEvent, onChange);
}

function readLanguage(): Language {
  return document.documentElement.lang === "en" ? "en" : "id";
}

function readTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function persistPreference(key: PreferenceKey, value: string) {
  try {
    localStorage.setItem(`citicho-${key}`, value);
    return true;
  } catch {
    return false;
  }
}

export function useLanguage() {
  return useSyncExternalStore(
    subscribeToPreferences,
    readLanguage,
    () => "id" as const,
  );
}

export function useTheme() {
  return useSyncExternalStore(
    subscribeToPreferences,
    readTheme,
    () => "light" as const,
  );
}

export function usePreferences() {
  return { language: useLanguage(), theme: useTheme() };
}

export function setPreference(key: "language", value: Language): void;
export function setPreference(key: "theme", value: Theme): void;
export function setPreference(key: PreferenceKey, value: Language | Theme) {
  if (key === "theme") document.documentElement.dataset.theme = value;
  else document.documentElement.lang = value;
  persistPreference(key, value);
  window.dispatchEvent(new Event(preferenceChangeEvent));
}
