"use client";

import { motionQuery } from "@/lib/motion";
import { useMediaQuery } from "./useMediaQuery";

export function useReducedMotion() {
  return useMediaQuery(motionQuery.reduced);
}
