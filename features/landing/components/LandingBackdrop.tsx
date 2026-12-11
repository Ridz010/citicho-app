"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { motionQuery } from "@/lib/motion";

/**
 * Large, faint pencil loops behind the whole page, like the guide circles on
 * a sketchbook spread. They turn slowly as the page scrolls.
 */
export default function LandingBackdrop() {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        gsap.utils.toArray<SVGElement>(".backdrop-loop", rootRef.current).forEach((loop, index) => {
          gsap.to(loop, {
            rotation: index % 2 ? -50 : 60,
            transformOrigin: "50% 50%",
            ease: "none",
            scrollTrigger: { start: 0, end: "max", scrub: 1 },
          });
        });
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className="landing-backdrop" aria-hidden>
      <svg className="backdrop-loop" style={{ top: "-12vh", left: "-18vw", width: "62vw" }} viewBox="0 0 400 400" fill="none">
        <ellipse cx="200" cy="200" rx="190" ry="160" />
        <ellipse cx="205" cy="195" rx="170" ry="182" transform="rotate(18 200 200)" />
        <ellipse cx="198" cy="206" rx="150" ry="120" transform="rotate(-24 200 200)" />
      </svg>
      <svg className="backdrop-loop" style={{ bottom: "-20vh", right: "-20vw", width: "70vw" }} viewBox="0 0 400 400" fill="none">
        <ellipse cx="200" cy="200" rx="185" ry="150" transform="rotate(10 200 200)" />
        <ellipse cx="196" cy="204" rx="160" ry="178" transform="rotate(-30 200 200)" />
        <path d="M40 220c30-90 150-140 240-90s70 170-40 180-170-70-120-130" />
      </svg>
    </div>
  );
}
