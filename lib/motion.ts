export const motionDuration = {
  press: 0.18,
  settle: 0.5,
  shift: 0.7,
  ribbon: 34,
} as const;

export const motionEase = {
  settle: "power3.out",
  shift: "expo.inOut",
  linear: "none",
} as const;

export const motionStagger = {
  tight: 0.04,
  base: 0.06,
} as const;

export const motionQuery = {
  full: "(prefers-reduced-motion: no-preference)",
  reduced: "(prefers-reduced-motion: reduce)",
} as const;

export const scrollScrub = {
  start: "top 65%",
  end: "bottom 65%",
  reach: "center 65%",
  lag: 0.6,
} as const;

export const scrollStart = {
  enter: "top 82%",
  focus: "top 60%",
} as const;
