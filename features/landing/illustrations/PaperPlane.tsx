export function PaperPlane({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M3 8 46 24 3 40 13 24Z"
        fill="var(--paper)"
        stroke="var(--foreground)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M46 24 13 24 18 36Z"
        fill="var(--accent)"
        stroke="var(--foreground)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
