"use client";

import { useMediaQuery } from "./useMediaQuery";

const mobileBreakpointPx = 768;

/** True below the sidebar's desktop breakpoint, read without an effect. */
export function useIsMobile() {
  return useMediaQuery(`(max-width: ${mobileBreakpointPx - 1}px)`);
}
