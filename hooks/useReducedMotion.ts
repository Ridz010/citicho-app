"use client";

import { useSyncExternalStore } from "react";
import { motionQuery } from "@/lib/motion";

function subscribeToMotionPreference(onChange: () => void) {
  const query = window.matchMedia(motionQuery.reduced);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeToMotionPreference,
    () => window.matchMedia(motionQuery.reduced).matches,
    () => false,
  );
}
