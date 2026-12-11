/*
 * Hand-drawn marks in the same pen as the marker stroke and hint arrow. Every
 * path that GSAP draws carries `data-draw`; the strokes use currentColor so
 * the doodles follow the theme. All of them are decorative (aria-hidden).
 */

const pen = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 3,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/** Alarm clock beside the hero headline: the hands sweep once when it lands. */
export function ClockDoodle({ className = "doodle clock-doodle" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 120" aria-hidden="true">
      <path
        className="clock-face-fill"
        d="M60 26C82 26 98 42 98 64S82 102 60 102 22 86 22 64 38 26 60 26Z"
      />
      <g {...pen}>
        <path data-draw d="M60 26C82 26 98 42 98 64S82 102 60 102 22 86 22 64 38 26 60 26Z" />
        <path data-draw d="M27 31C19 19 31 9 45 18" />
        <path data-draw d="M93 31C101 19 89 9 75 18" />
        <path data-draw d="M37 96 29 108M83 96 91 108" />
        <path data-draw d="M60 33v6M60 89v6M29 64h6M85 64h6" />
        <path className="clock-hand clock-minute" d="M60 64V42" />
        <path className="clock-hand clock-hour" d="M60 64 73 72" />
      </g>
      <circle cx="60" cy="64" r="4" fill="currentColor" />
    </svg>
  );
}

/** Moon and z's over the last night before the deadline. */
export function MoonDoodle({ className = "doodle moon-doodle" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 90 64" aria-hidden="true">
      <g {...pen}>
        <path data-draw d="M32 8C15 12 8 31 17 45 26 58 47 57 55 46 40 48 27 38 27 23 27 16 29 12 32 8Z" />
        <path className="moon-z" d="M56 22h10L56 32h10" />
        <path className="moon-z" d="M71 8h8l-8 8h8" />
      </g>
    </svg>
  );
}

/** Loose circle a teacher would draw around the two crowded days. */
export function CircleScribble({ className = "doodle circle-scribble" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 220" preserveAspectRatio="none" aria-hidden="true">
      <path
        data-draw
        {...pen}
        strokeWidth={3.5}
        vectorEffect="non-scaling-stroke"
        d="M112 9C42 4 7 42 9 111S62 214 121 212 197 160 194 99 158 9 94 15C80 16 70 19 61 24"
      />
    </svg>
  );
}

/** Curved hand-drawn arrow; flip it with the `is-flipped` class. */
export function HandArrow({ className = "doodle hand-arrow" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 110 60" aria-hidden="true">
      <g {...pen}>
        <path data-draw d="M6 12C30 4 66 6 84 26 92 35 96 42 98 50" />
        <path data-draw d="M86 44 98 52 104 38" />
      </g>
    </svg>
  );
}

/** Big question mark in the FAQ aside; the dot drops in last. */
export function QuestionDoodle({ className = "doodle question-doodle" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 170" aria-hidden="true">
      <path
        data-draw
        {...pen}
        strokeWidth={7}
        d="M30 46C29 20 51 7 70 8 93 10 106 29 99 50 93 68 64 71 62 94V108"
      />
      <circle className="question-dot" cx="62" cy="134" r="8" fill="currentColor" />
    </svg>
  );
}

export type StepIconId = "note" | "time" | "plan" | "shift";

/** Small icons drawn next to each How it works step when the thread reaches it. */
export function StepIcon({ id }: { id: StepIconId }) {
  return (
    <svg className="doodle step-icon" viewBox="0 0 40 40" aria-hidden="true">
      <g {...pen} strokeWidth={2.6}>
        {id === "note" && (
          <>
            <path data-draw d="M7 31 28 10l5 5-21 21-7 2Z" />
            <path data-draw d="M24 14l5 5" />
          </>
        )}
        {id === "time" && (
          <>
            <path data-draw d="M20 5C28 5 35 12 35 20S28 35 20 35 5 28 5 20 12 5 20 5Z" />
            <path data-draw d="M20 11v9l7 4" />
          </>
        )}
        {id === "plan" && (
          <>
            <path data-draw d="M6 10h28v24H6Z" />
            <path data-draw d="M6 17h28M13 6v8M27 6v8" />
            <path data-draw d="M13 26l4 4 9-9" />
          </>
        )}
        {id === "shift" && (
          <>
            <path data-draw d="M6 14h24M24 8l6 6-6 6" />
            <path data-draw d="M34 28H10M16 22l-6 6 6 6" />
          </>
        )}
      </g>
    </svg>
  );
}
