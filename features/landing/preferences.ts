import { useSyncExternalStore } from "react";

export type Language = "id" | "en";
export type Theme = "light" | "dark";
const eventName = "citicho-preference-change";

function subscribe(listener: () => void) {
  window.addEventListener(eventName, listener);
  return () => window.removeEventListener(eventName, listener);
}

export function usePreferences() {
  const language: Language = useSyncExternalStore(
    subscribe,
    () => (document.documentElement.lang === "en" ? "en" : "id"),
    () => "id" as const,
  );
  const theme: Theme = useSyncExternalStore(
    subscribe,
    () =>
      document.documentElement.dataset.theme === "dark" ? "dark" : "light",
    () => "light" as const,
  );
  return { language, theme };
}

export function setPreference(key: "language", value: Language): void;
export function setPreference(key: "theme", value: Theme): void;
export function setPreference(
  key: "language" | "theme",
  value: Language | Theme,
) {
  if (key === "theme") document.documentElement.dataset.theme = value;
  else document.documentElement.lang = value;
  try {
    localStorage.setItem(`citicho-${key}`, value);
  } catch {
    // Keep the selection for this page when browser storage is unavailable.
  }
  window.dispatchEvent(new Event(eventName));
}
