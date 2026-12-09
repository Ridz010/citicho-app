export function MarkerStroke({
  className = "marker-stroke",
}: {
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 200 18"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M4 11Q55 2 143 5L48 14Q111 8 195 9"
        fill="none"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HintArrow({
  className = "hint-arrow",
}: {
  className?: string;
}) {
  return (
    <svg className={className} viewBox="0 0 80 56" aria-hidden="true">
      <path
        d="M74 6C60 4 44 12 40 26C37 38 26 46 10 47M10 47L20 38M10 47L21 54"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
