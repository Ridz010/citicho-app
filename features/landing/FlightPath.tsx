import { useEffect, useRef } from "react";

export default function FlightPath() {
  const svg = useRef<SVGSVGElement>(null);
  const route = useRef<SVGPathElement>(null);
  const plane = useRef<SVGGElement>(null);

  useEffect(() => {
    const drawing = svg.current;
    const path = route.current;
    const marker = plane.current;
    if (!drawing || !path || !marker) return;
    const length = path.getTotalLength();
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    function paint() {
      frame = 0;
      if (!drawing || !path || !marker) return;
      const top = drawing.getBoundingClientRect().top + window.scrollY;
      const start = Math.max(0, top - innerHeight * 0.95);
      const end = Math.min(
        document.documentElement.scrollHeight - innerHeight,
        top - innerHeight * 0.2,
      );
      const progress = motion.matches
        ? 1
        : Math.min(
            1,
            Math.max(0, (scrollY - start) / Math.max(1, end - start)),
          );
      const at = progress * length;
      const point = path.getPointAtLength(at);
      const before = path.getPointAtLength(Math.max(0, at - 1));
      const after = path.getPointAtLength(Math.min(length, at + 1));
      const angle =
        (Math.atan2(after.y - before.y, after.x - before.x) * 180) / Math.PI;
      marker.setAttribute(
        "transform",
        `translate(${point.x} ${point.y}) rotate(${angle})`,
      );
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    paint();
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
    };
  }, []);

  return (
    <svg
      ref={svg}
      viewBox="0 0 880 145"
      className="flight-path"
      aria-hidden="true"
      focusable="false"
    >
      <path
        ref={route}
        d="M 825 20 C 693 142 552 24 476 48 C 406 70 434 133 480 109 C 529 78 395 23 306 60 S 156 113 55 119"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeDasharray="5 7"
        strokeLinecap="round"
      />
      <circle
        cx="55"
        cy="119"
        r="7"
        fill="var(--secondary)"
        stroke="currentColor"
        strokeWidth="2"
      />
      <g
        ref={plane}
        transform="translate(825 20) rotate(145)"
        stroke="var(--midnight-mirage)"
        strokeWidth="2"
        strokeLinejoin="round"
      >
        <path
          d="M24 0 -18 -14 -9 0 -18 14 Z"
          fill="var(--first-colors-of-spring)"
        />
        <path d="M24 0 -9 0 -18 14 Z" fill="var(--mantis)" />
      </g>
    </svg>
  );
}
