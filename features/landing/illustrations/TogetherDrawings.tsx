import type { TogetherFeatureId } from "../content/together";

/*
 * Drawings for the "Bersama" section, in the same pen as the other landing
 * doodles: currentColor strokes (they follow the theme), flat fills from the
 * palette, and `data-draw` on every stroke GSAP traces once. Decorative only.
 */

const pen = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 3,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function Face({ x, y, fill, smile = true }: { x: number; y: number; fill: string; smile?: boolean }) {
  return (
    <g>
      <circle cx={x} cy={y} r="14" fill={fill} stroke="currentColor" strokeWidth="3" />
      <circle cx={x - 5} cy={y - 2} r="1.8" fill="currentColor" />
      <circle cx={x + 5} cy={y - 2} r="1.8" fill="currentColor" />
      <path {...pen} strokeWidth={2.4} d={smile ? `M${x - 5} ${y + 5}q5 5 10 0` : `M${x - 5} ${y + 7}h10`} />
    </g>
  );
}

/**
 * The section's lead drawing: three people around one task sheet, each with
 * a thread to their part, and the shared flame above them.
 */
export function TogetherScene({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 320 220" aria-hidden="true">
      {/* Threads from each person to the sheet. */}
      <g {...pen} strokeDasharray="2 9" strokeWidth={3}>
        <path data-draw d="M62 150C88 132 110 128 128 124" />
        <path data-draw d="M160 190C160 176 160 168 160 156" />
        <path data-draw d="M258 150C232 132 210 128 192 124" />
      </g>
      {/* The task sheet, split into three parts. */}
      <g className="together-sheet">
        <rect x="118" y="62" width="84" height="94" rx="8" fill="var(--paper)" stroke="currentColor" strokeWidth="3" />
        <path {...pen} data-draw d="M130 80h44" />
        <rect className="together-part" x="130" y="92" width="60" height="12" rx="3" fill="var(--comfortable)" stroke="currentColor" strokeWidth="2" />
        <rect className="together-part" x="130" y="110" width="60" height="12" rx="3" fill="var(--busy)" stroke="currentColor" strokeWidth="2" />
        <rect className="together-part" x="130" y="128" width="60" height="12" rx="3" fill="var(--paper)" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3" />
      </g>
      {/* Shared flame. */}
      <g className="together-flame">
        <path
          d="M160 14c10 12 18 20 18 32a18 18 0 0 1-36 0c0-8 4-14 9-19 1 7 4 10 7 11-1-9-1-16 2-24Z"
          fill="var(--busy)"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path {...pen} strokeWidth={2.4} d="M153 46c2 5 5 7 7 7s6-3 7-8" />
      </g>
      <g className="together-person">
        <Face x={48} y={160} fill="var(--comfortable)" />
        <path {...pen} d="M30 200c4-14 12-20 18-20s14 6 18 20" />
      </g>
      <g className="together-person">
        <Face x={160} y={176} fill="var(--busy)" />
      </g>
      <g className="together-person">
        <Face x={272} y={160} fill="var(--paper)" />
        <path {...pen} d="M254 200c4-14 12-20 18-20s14 6 18 20" />
      </g>
      {/* Little ticks: work being finished. */}
      <g {...pen} className="together-ticks">
        <path data-draw d="M210 92l5 5 9-11" />
        <path data-draw d="M94 96l5 5 9-11" />
      </g>
    </svg>
  );
}

/** One small drawing per feature card. */
export function TogetherIcon({ id, className }: { id: TogetherFeatureId; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      {id === "friends" && (
        <>
          <circle cx="24" cy="26" r="10" fill="var(--comfortable)" stroke="currentColor" strokeWidth="3" />
          <circle cx="42" cy="30" r="9" fill="var(--busy)" stroke="currentColor" strokeWidth="3" />
          <path {...pen} data-draw d="M8 54c3-10 9-15 16-15s12 4 15 11M34 54c2-8 6-12 10-12s9 4 11 12" />
          <path {...pen} data-draw d="M50 10v10M45 15h10" />
        </>
      )}
      {id === "tasks" && (
        <>
          <rect x="12" y="8" width="40" height="48" rx="5" fill="var(--paper)" stroke="currentColor" strokeWidth="3" />
          <rect x="18" y="18" width="28" height="7" rx="2" fill="var(--comfortable)" stroke="currentColor" strokeWidth="2" />
          <rect x="18" y="30" width="28" height="7" rx="2" fill="var(--busy)" stroke="currentColor" strokeWidth="2" />
          <path {...pen} data-draw strokeDasharray="3 3" d="M18 46h28" />
        </>
      )}
      {id === "streak" && (
        <>
          <path
            d="M32 6c9 10 15 17 15 27a15 15 0 0 1-30 0c0-7 3-12 8-16 1 6 3 8 6 9-1-8-1-13 1-20Z"
            fill="var(--busy)"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path {...pen} data-draw d="M8 58h48" />
          <path {...pen} data-draw d="M14 52l4-4M50 52l-4-4" />
        </>
      )}
      {id === "chat" && (
        <>
          <path d="M8 12h40a6 6 0 0 1 6 6v18a6 6 0 0 1-6 6H24l-10 9v-9H8a6 6 0 0 1-6-6V18a6 6 0 0 1 6-6Z" fill="var(--paper)" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
          <text x="28" y="33" textAnchor="middle" fontSize="16" fontWeight="800" fill="currentColor">@</text>
          <circle cx="54" cy="46" r="7" fill="var(--comfortable)" stroke="currentColor" strokeWidth="2.5" />
        </>
      )}
      {id === "workload" && (
        <>
          <rect x="8" y="10" width="14" height="14" rx="2" fill="var(--comfortable)" stroke="currentColor" strokeWidth="2.5" />
          <rect x="25" y="10" width="14" height="14" rx="2" fill="var(--busy)" stroke="currentColor" strokeWidth="2.5" />
          <rect x="42" y="10" width="14" height="14" rx="2" fill="var(--overload)" stroke="currentColor" strokeWidth="2.5" />
          <rect x="8" y="28" width="14" height="14" rx="2" fill="var(--busy)" stroke="currentColor" strokeWidth="2.5" />
          <rect x="25" y="28" width="14" height="14" rx="2" fill="var(--comfortable)" stroke="currentColor" strokeWidth="2.5" />
          <rect x="42" y="28" width="14" height="14" rx="2" fill="var(--comfortable)" stroke="currentColor" strokeWidth="2.5" />
          <path {...pen} data-draw d="M8 54h48" />
        </>
      )}
      {id === "wrapped" && (
        <>
          <rect x="16" y="6" width="32" height="52" rx="6" fill="var(--paper)" stroke="currentColor" strokeWidth="3" />
          <rect x="22" y="38" width="5" height="12" fill="var(--comfortable)" stroke="currentColor" strokeWidth="2" />
          <rect x="30" y="30" width="5" height="20" fill="var(--busy)" stroke="currentColor" strokeWidth="2" />
          <rect x="38" y="34" width="5" height="16" fill="var(--comfortable)" stroke="currentColor" strokeWidth="2" />
          <path {...pen} data-draw d="M23 16h18M23 23h11" />
        </>
      )}
    </svg>
  );
}
