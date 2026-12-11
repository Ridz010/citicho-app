"use client";

import { useEffect, useSyncExternalStore } from "react";

/*
 * The landing page is prerendered for everyone, so its buttons cannot know
 * who is signed in. A small server component behind Suspense reads the
 * session per request and renders <SessionMarker>; the marker publishes the
 * answer here, and the landing buttons switch from "Masuk / Daftar" to
 * "Dashboard". This is a label hint only: /dashboard still checks the session.
 */

let signedIn = false;
const listeners = new Set<() => void>();

function publish(next: boolean) {
  if (signedIn === next) return;
  signedIn = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSignedIn() {
  return useSyncExternalStore(
    subscribe,
    () => signedIn,
    () => false,
  );
}

export function SessionMarker({ signedIn: value }: { signedIn: boolean }) {
  useEffect(() => {
    publish(value);
    // Leaving the page forgets the answer: the next visit asks the server again.
    return () => publish(false);
  }, [value]);
  return null;
}
