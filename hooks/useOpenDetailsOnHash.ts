"use client";

import { useEffect } from "react";

function openTargetedDetails() {
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (!id) return;
  const target = document.getElementById(id);
  if (!(target instanceof HTMLDetailsElement)) return;
  target.open = true;
  target.querySelector("summary")?.focus({ preventScroll: true });
}

export function useOpenDetailsOnHash() {
  useEffect(() => {
    openTargetedDetails();
    window.addEventListener("hashchange", openTargetedDetails);
    return () => window.removeEventListener("hashchange", openTargetedDetails);
  }, []);
}
