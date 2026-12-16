import { cn } from "@/lib/utils";

/**
 * Social Streak drawings. Same hand as the personal StreakFlame: 2 to 3 px
 * ink lines in `foreground`, fills from the palette tokens, so they follow
 * light and dark themes without extra colours.
 */

/** Two flames leaning together: the shared streak. Outlines only when the streak is not lit. */
export function SharedFlame({ lit, className }: { lit: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 88 72"
      className={cn("group stroke-foreground [stroke-linejoin:round]", className)}
      data-lit={lit ? "" : undefined}
      aria-hidden
    >
      <path
        data-flame="left"
        className="fill-surface stroke-[2.5] group-data-lit:fill-comfortable"
        d="M30 14c2 8 11 13 14 22 4 12-3 26-14 27-12 1-19-9-17-20 1-7 5-11 7-16 3 4 3 7 6 9-1-8 1-15 4-22Z"
      />
      <path
        data-flame="right"
        className="fill-surface stroke-3 group-data-lit:fill-secondary"
        d="M56 6c3 10 14 16 18 28 5 15-4 32-18 33-15 1-24-11-22-25 1-9 7-14 9-21 4 6 4 10 8 12-1-10 1-19 5-27Z"
      />
      <path
        className="fill-none stroke-[2.5] [stroke-dasharray:4_5] group-data-lit:fill-surface group-data-lit:[stroke-dasharray:none]"
        d="M56 38c2 5 7 8 8 14 1 7-3 11-8 11s-9-4-8-10c1-4 3-6 4-9 2 2 2 4 3 5 0-4 0-7 1-11Z"
      />
      <path
        data-flame="spark"
        className="fill-none stroke-2 opacity-0 group-data-lit:fill-accent group-data-lit:opacity-100"
        d="M80 8l1.6 4 4 1.6-4 1.6L80 19l-1.6-3.8-4-1.6 4-1.6Z"
      />
    </svg>
  );
}

// Light fills in both themes, so the navy initials always read.
const tones = [
  "bg-comfortable",
  "bg-secondary",
  "bg-[#F6F7ED]",
  "bg-[color-mix(in_srgb,#74C365_45%,#F6F7ED)]",
];

/** First letters of the first and last word; a note such as "(Kamu)" is not part of the name. */
function initials(name: string) {
  const parts = name
    .replace(/\([^)]*\)/g, " ")
    .trim()
    .split(/\s+/)
    .map((part) => part.match(/[\p{L}\p{N}]/u)?.[0] ?? "")
    .filter(Boolean);
  return ((parts[0] ?? "") + (parts.length > 1 ? (parts.at(-1) ?? "") : "")).toUpperCase();
}

/**
 * A friend as a rounded cell (the 30-minute cell of the logo) with initials.
 * A small ink tick marks someone who already worked today.
 */
export function FriendAvatar({
  name,
  index,
  done,
  me,
  size = "md",
}: {
  name: string;
  index: number;
  done?: boolean;
  me?: boolean;
  size?: "sm" | "md";
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-grid shrink-0 place-items-center rounded-md border-2 border-foreground font-extrabold text-[#001F3F]",
        size === "md" ? "size-10 text-sm" : "size-7 text-[0.6875rem]",
        me ? "bg-foreground text-background" : tones[index % tones.length],
      )}
    >
      {initials(name)}
      {done && (
        <svg viewBox="0 0 16 16" className="absolute -right-1.5 -bottom-1.5 size-4.5 stroke-foreground">
          <rect x="1" y="1" width="14" height="14" rx="4" className="fill-comfortable stroke-[1.5]" />
          <path d="M4.5 8.3l2.3 2.3 4.7-5" className="fill-none stroke-2 [stroke-linecap:round] [stroke-linejoin:round]" />
        </svg>
      )}
    </span>
  );
}

/** A light tap: a cell with three motion strokes. Used on the Senggol button and nudge notes. */
export function NudgeMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("stroke-current [stroke-linecap:round] [stroke-linejoin:round]", className)} aria-hidden>
      <rect x="9" y="7" width="12" height="12" rx="3.5" className="fill-none stroke-2" />
      <path d="M2.5 9.5h3.5M1.5 13h4.5M2.5 16.5h3.5" className="fill-none stroke-2" />
      <path d="M13 12.5l1.8 1.8 3-3.4" className="fill-none stroke-[1.75]" />
    </svg>
  );
}

/** Empty state: two paper cells joined by a hand-drawn thread, a small flame waiting in the middle. */
export function TogetherDoodle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 110" className={cn("stroke-foreground [stroke-linecap:round] [stroke-linejoin:round]", className)} aria-hidden>
      <rect x="14" y="30" width="54" height="54" rx="12" className="fill-paper stroke-[2.5]" transform="rotate(-6 41 57)" />
      <rect x="152" y="28" width="54" height="54" rx="12" className="fill-comfortable stroke-[2.5]" transform="rotate(5 179 55)" />
      <circle cx="41" cy="50" r="7" className="fill-surface stroke-2" />
      <path d="M28 74c4-9 22-9 26 0" className="fill-none stroke-2" />
      <circle cx="179" cy="48" r="7" className="fill-surface stroke-2" />
      <path d="M166 72c4-9 22-9 26 0" className="fill-none stroke-2" />
      <path d="M70 60c18-22 30 14 44-2s22-18 36-2" className="fill-none stroke-2 [stroke-dasharray:5_6]" />
      <path
        className="fill-secondary stroke-2"
        d="M110 22c1.5 5 7 8 9 14 2.5 7.5-2 16-9 16.5-7.5.5-12-5.5-11-12.5.5-4.5 3.5-7 4.5-10.5 2 3 2 5 4 6-.5-5 .5-9.5 2.5-13.5Z"
      />
    </svg>
  );
}

/** A shared badge as a tilted sticker. Dashed and quiet until reached. */
export function BadgeSticker({ days, label, reached }: { days: number; label: string; reached: boolean }) {
  return (
    <span className="inline-grid justify-items-center gap-1 text-center">
      <svg
        viewBox="0 0 56 56"
        className={cn("size-12 stroke-foreground", reached ? "-rotate-6" : "opacity-60")}
        aria-hidden
      >
        <path
          d="M28 3l6.5 5.5 8.5-.8 2.2 8.3 7.6 4-3.2 7.9 3.2 7.9-7.6 4-2.2 8.3-8.5-.8L28 53l-6.5-5.5-8.5.8-2.2-8.3-7.6-4L6.4 28l-3.2-7.9 7.6-4L13 7.7l8.5.8Z"
          className={cn("stroke-2", reached ? "fill-accent" : "fill-none [stroke-dasharray:4_4]")}
        />
        <text
          x="28"
          y="33"
          textAnchor="middle"
          className={cn("font-heading text-[15px]", reached ? "fill-[#001F3F]" : "fill-muted-foreground")}
          stroke="none"
        >
          {days}
        </text>
      </svg>
      <span className={cn("text-xs font-bold", !reached && "text-muted-foreground")}>{label}</span>
    </span>
  );
}
