export const motionDuration = {
  press: 0.18,
  settle: 0.5,
  shift: 0.7,
  entrance: 0.9,
  ribbon: 34,
} as const;

export const motionEase = {
  settle: "power3.out",
  shift: "expo.inOut",
  drop: "back.out(1.5)",
  slap: "back.out(2.6)",
  glide: "power2.inOut",
  linear: "none",
} as const;

export const motionStagger = {
  tight: 0.04,
  base: 0.06,
  loose: 0.12,
} as const;

export const motionQuery = {
  full: "(prefers-reduced-motion: no-preference)",
  reduced: "(prefers-reduced-motion: reduce)",
  narrow: "(max-width: 899px)",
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
  land: "center 60%",
} as const;

export const entranceDistance = {
  near: 28,
  far: 64,
} as const;

export const entranceTurnDeg = {
  paper: -3,
  sticker: 9,
} as const;

export const parallaxDepthPx = {
  near: 36,
  far: 84,
} as const;

export const parallaxNarrowShare = 0.5;
