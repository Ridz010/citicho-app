"use client";

import { useRef } from "react";
import { useThreadPath } from "@/hooks/useThreadPath";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import {
  entranceDistance,
  entranceTurnDeg,
  motionDuration,
  motionEase,
  motionQuery,
  motionStagger,
  scrollScrub,
} from "@/lib/motion";
import { howItWorksContent } from "../content/howItWorks";
import { sectionIds } from "../content/localized";
import Link from "next/link";
import { routes } from "@/lib/routes";
import SectionHeading from "../components/SectionHeading";
import StickerField from "../components/StickerField";
import { StepIcon, type StepIconId } from "../illustrations/Doodles";
import { useLanguage } from "@/lib/preferences";
import "./how-it-works-section.css";

/*
 * A thread draws from step to step as you read, and each note swings in from
 * its side when the thread reaches it, so the four steps read as one path.
 */
const threadAnchorSelector = "[data-thread-anchor]";
const reachedClass = "is-reached";
// One hand-drawn icon per step, in step order.
const stepIcons: StepIconId[] = ["note", "time", "plan", "shift"];

export default function HowItWorksSection() {
  const content = howItWorksContent[useLanguage()];
  const sectionRef = useRef<HTMLElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const thread = useThreadPath(boardRef, threadAnchorSelector);

  useGSAP(
    () => {
      if (!thread.d) return;
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        gsap.fromTo(
          ".thread-line",
          { drawSVG: "0%" },
          {
            drawSVG: "100%",
            ease: motionEase.linear,
            scrollTrigger: {
              trigger: boardRef.current,
              start: scrollScrub.start,
              end: scrollScrub.end,
              scrub: scrollScrub.lag,
            },
          },
        );
        gsap.utils.toArray<HTMLElement>(".work-step").forEach((step, index) => {
          const side = index % 2 === 0 ? -1 : 1;
          const arrival = gsap.fromTo(
            step.querySelector(".step-body"),
            {
              x: side * entranceDistance.far,
              rotation: side * entranceTurnDeg.paper,
              autoAlpha: 0,
            },
            {
              x: 0,
              rotation: 0,
              autoAlpha: 1,
              duration: motionDuration.entrance,
              ease: motionEase.drop,
              paused: true,
            },
          );
          const icon = step.querySelectorAll(".step-icon [data-draw]");
          const sketch = gsap.fromTo(
            icon,
            { drawSVG: "0%" },
            {
              drawSVG: "100%",
              duration: motionDuration.shift,
              ease: motionEase.settle,
              stagger: motionStagger.base,
              delay: motionDuration.press,
              paused: true,
            },
          );
          ScrollTrigger.create({
            trigger: step.querySelector(threadAnchorSelector),
            start: scrollScrub.reach,
            onEnter: () => {
              step.classList.add(reachedClass);
              arrival.play();
              sketch.play();
            },
            onLeaveBack: () => {
              step.classList.remove(reachedClass);
              arrival.reverse();
              sketch.reverse();
            },
          });
        });
      });
      return () => media.revert();
    },
    { scope: sectionRef, dependencies: [thread.d], revertOnUpdate: true },
  );

  return (
    <section
      ref={sectionRef}
      id={sectionIds.howItWorks}
      tabIndex={-1}
      className="how-section"
      aria-labelledby="how-title"
    >
      <StickerField
        items={[
          { kind: "bulb", at: { top: "2rem", right: "5%" }, size: 5, rotate: 8, fill: "var(--mantis)" },
          { kind: "sparkle", at: { bottom: "3rem", left: "1%" }, size: 3, rotate: -10, wide: true },
          { kind: "curl", at: { top: "6.5rem", right: "20%" }, size: 6, rotate: 6, wide: true },
        ]}
      />
      <SectionHeading
        id="how-title"
        tag={content.label}
        lead={content.headingLead}
        emphasis={content.headingEmphasis}
      />

      <div ref={boardRef} className="thread-board">
        <svg
          className="thread-svg"
          width={thread.width}
          height={thread.height}
          viewBox={`0 0 ${thread.width || 1} ${thread.height || 1}`}
          aria-hidden
        >
          <path className="thread-track" d={thread.d} />
          <path className="thread-line" d={thread.d} />
        </svg>
        <ol className="work-steps">
          {content.steps.map((step, index) => (
            <li key={step.title} className="work-step">
              <span className="step-marker" data-thread-anchor aria-hidden />
              <div className="step-body">
                <h3>
                  <StepIcon id={stepIcons[index] ?? "note"} />
                  {step.title}
                </h3>
                <div className="step-note">
                  <p>{step.description}</p>
                  <p className="step-example">{step.example}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <p className="how-guide">
        {content.guideLead}{" "}
        <Link href={routes.publicGuide} className="how-guide-link">
          {content.guideLink} →
        </Link>
      </p>
    </section>
  );
}
