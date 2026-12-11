/*
 * Lines that sit on the page use currentColor so they follow the theme. Lines
 * drawn on top of a yellow or green fill stay navy, because those fills do not
 * change between themes.
 */
export function CapacityGauge() {
  return (
    <svg viewBox="0 0 110 80" aria-hidden="true" className="benefit-drawing">
      <path
        d="M12 64a43 43 0 0 1 86 0Z"
        fill="var(--first-colors-of-spring)"
        stroke="var(--midnight-mirage)"
        strokeWidth="3"
      />
      <path
        d="M18 60h7m4-23 5 6m21-16v8m25 4-5 6m10 15h8"
        stroke="currentColor"
        strokeWidth="3"
      />
      <g fill="var(--midnight-mirage)">
        <path d="m51 61 26-22-19 27Z" />
        <circle cx="55" cy="62" r="5" />
      </g>
    </svg>
  );
}

export function MovedSession() {
  return (
    <svg
      viewBox="0 0 110 80"
      aria-hidden="true"
      className="benefit-drawing"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinejoin="round"
    >
      <rect x="6" y="22" width="31" height="36" rx="4" strokeDasharray="4 4" />
      <path d="M37 40h27m-8-8 8 8-8 8" />
      <g stroke="var(--midnight-mirage)">
        <rect x="72" y="18" width="31" height="39" rx="4" fill="var(--mantis)" />
        <path d="M72 29h31m-23 13 5 5 10-11" />
      </g>
    </svg>
  );
}
