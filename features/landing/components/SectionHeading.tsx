"use client";

import { useRef, type ReactNode } from "react";
import { MarkerStroke } from "@/components/ui/InkMarks";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import {
  entranceDistance,
  motionDuration,
  motionEase,
  motionQuery,
  motionStagger,
  scrollStart,
} from "@/lib/motion";

const tagStartScale = 1.8;
const tagStartTurnDeg = -24;

/**
 * Section opener shared by Benefits, How it works, Features and FAQ. On
 * scroll, the yellow sticker is slapped on, the title rises word by word out
 * of a mask (GSAP SplitText), the marker underlines the emphasis, and the
 * intro follows. Reduced motion shows everything in place.
 */
export default function SectionHeading({
  id,
  tag,
  lead,
  emphasis,
  intro,
  children,
  className,
}: {
  id: string;
  tag: string;
  lead: string;
  emphasis: string;
  intro?: string;
  children?: ReactNode;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      const title = root?.querySelector("h2");
      if (!root || !title) return;
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        const split = SplitText.create(title, { type: "words", mask: "words" });
        gsap
          .timeline({ scrollTrigger: { trigger: root, start: scrollStart.enter, once: true } })
          .from(".section-tag", {
            scale: tagStartScale,
            rotation: tagStartTurnDeg,
            y: -entranceDistance.near,
            autoAlpha: 0,
            duration: motionDuration.settle,
            ease: motionEase.slap,
          })
          .from(
            split.words,
            {
              yPercent: 110,
              rotation: 4,
              duration: motionDuration.entrance,
              ease: motionEase.settle,
              stagger: motionStagger.base,
            },
            "-=0.25",
          )
          .from(
            ".marker-stroke path",
            { drawSVG: "0%", duration: motionDuration.shift, ease: motionEase.settle },
            "-=0.45",
          )
          .from(
            ".section-intro, .section-heading-extra",
            { autoAlpha: 0, y: entranceDistance.near / 2, duration: motionDuration.settle },
            "-=0.5",
          );
        return () => split.revert();
      });
      return () => media.revert();
    },
    { scope: rootRef, dependencies: [lead, emphasis], revertOnUpdate: true },
  );

  return (
    <div ref={rootRef} className={["section-heading", className].filter(Boolean).join(" ")}>
      <p className="section-tag">{tag}</p>
      <h2 id={id} className="section-title">
        {lead}{" "}
        <span className="title-emphasis">
          {emphasis}
          <MarkerStroke />
        </span>
      </h2>
      {intro && <p className="section-intro">{intro}</p>}
      {children && <div className="section-heading-extra">{children}</div>}
    </div>
  );
}
