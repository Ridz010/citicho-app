import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/*
 * Hand-drawn stickers in the style of a sticker sheet: a thick ink outline, a
 * flat fill and a small offset shadow drawn as a second shape. All are
 * decorative (aria-hidden) and take their colours from CSS variables, so they
 * follow the light and dark themes. `data-draw` marks strokes GSAP may draw in.
 */

interface StickerProps {
  className?: string;
  /** Fill colour, any CSS colour or var(). */
  fill?: string;
  style?: CSSProperties;
}

const ink = "var(--sticker-ink, var(--midnight-mirage))";

/** Four-point sparkle, the star used across the reference sheet. */
export function SparkleSticker({ className, fill = "var(--first-colors-of-spring)", style }: StickerProps) {
  const d = "M40 4c3 17 9 27 32 36-23 9-29 19-32 36-3-17-9-27-32-36 23-9 29-19 32-36Z";
  return (
    <svg viewBox="0 0 84 84" className={cn("sticker sticker-sparkle", className)} style={style} aria-hidden>
      <path d={d} transform="translate(4 4)" fill={ink} />
      <path data-draw d={d} fill={fill} stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
    </svg>
  );
}

/** Eight-point burst with a wobbly edge. */
export function BurstSticker({ className, fill = "#c9b8f2", style }: StickerProps) {
  const d =
    "M44 2L52.2 21.4L68.3 15L64.8 32L85.4 36.7L67.6 48.2L76.7 62.9L59.4 62.4L58.4 83.5L44 68L31.1 79.5L28.6 62.4L7.6 65L20.4 48.2L6.8 37.4L23.2 32L17 11.8L35.8 21.4Z";
  return (
    <svg viewBox="0 0 92 92" className={cn("sticker sticker-burst", className)} style={style} aria-hidden>
      <path d={d} transform="translate(4 4)" fill={ink} />
      <path data-draw d={d} fill={fill} stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
    </svg>
  );
}

/** A plain smile: two dots and a curve, no face outline. */
export function SmileDoodle({ className, style }: Omit<StickerProps, "fill">) {
  return (
    <svg
      viewBox="0 0 48 40"
      className={cn("sticker sticker-smile", className)}
      style={style}
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      aria-hidden
    >
      <path data-draw d="M14 8v6" />
      <path data-draw d="M32 8v6" />
      <path data-draw d="M6 22c6 14 30 14 36 0" />
    </svg>
  );
}

/** Light bulb in a round badge: "an idea", for the hero and tips. */
export function BulbSticker({ className, fill = "var(--first-colors-of-spring)", style }: StickerProps) {
  return (
    <svg viewBox="0 0 96 96" className={cn("sticker sticker-bulb", className)} style={style} aria-hidden>
      <circle cx="50" cy="50" r="42" fill={ink} />
      <circle cx="46" cy="46" r="42" fill={fill} stroke={ink} strokeWidth="3.5" />
      <g fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path data-draw d="M46 22c-11 0-18 8-18 17 0 7 4 11 7 14 2 2 3 5 3 8h16c0-3 1-6 3-8 3-3 7-7 7-14 0-9-7-17-18-17Z" fill="var(--praxeti-white)" />
        <path data-draw d="M39 67h14M41 73h10" />
        <path data-draw d="M42 49l4 5 4-5M46 54v7" />
        <path data-draw className="bulb-ray" d="M46 10v6M20 20l4 4M72 20l-4 4M14 42h5M78 42h-5" />
      </g>
    </svg>
  );
}

/** A loose spiral scribble, like a pen testing ink. */
export function ScribbleDoodle({ className, style }: Omit<StickerProps, "fill">) {
  return (
    <svg
      viewBox="0 0 160 120"
      className={cn("sticker sticker-scribble", className)}
      style={style}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden
    >
      <path
        data-draw
        d="M20 70c10-40 60-55 95-35s25 60-15 62S30 80 45 55s60-30 75-5 0 45-35 40-40-30-15-40 40 5 30 20"
      />
    </svg>
  );
}

/** A curly arrow, for "this way". */
export function CurlArrowDoodle({ className, style }: Omit<StickerProps, "fill">) {
  return (
    <svg
      viewBox="0 0 120 80"
      className={cn("sticker sticker-curl", className)}
      style={style}
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path data-draw d="M6 60c20-30 45-40 60-25 10 10-2 25-12 18s5-30 30-35c10-2 20 0 28 4" />
      <path data-draw d="M100 12l12 10-15 6" />
    </svg>
  );
}

/** A little rounded heart, for "well done". */
export function HeartSticker({ className, fill = "#f8a5b8", style }: StickerProps) {
  const d = "M36 62C18 50 6 39 6 25 6 15 14 8 23 8c6 0 10 3 13 8 3-5 7-8 13-8 9 0 17 7 17 17 0 14-12 25-30 37Z";
  return (
    <svg viewBox="0 0 76 70" className={cn("sticker sticker-heart", className)} style={style} aria-hidden>
      <path d={d} transform="translate(3 3)" fill={ink} />
      <path data-draw d={d} fill={fill} stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
    </svg>
  );
}
