"use client";

import { useRef } from "react";
import ScrollEntrance from "@/components/ui/ScrollEntrance";
import { useThreadPath } from "@/hooks/useThreadPath";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import {
  entranceDistance,
  entranceTurnDeg,
  motionDuration,
  motionEase,
  motionQuery,
  scrollScrub,
} from "@/lib/motion";
import { howItWorksContent } from "../content/howItWorks";
import { sectionIds } from "../content/localized";
import { MarkerStroke } from "@/components/ui/InkMarks";
import { useLanguage } from "@/lib/preferences";
import "./how-it-works-section.css";

/*
 * A thread draws from step to step as you read, and each note swings in from
 * its side when the thread reaches it, so the four steps read as one path.
 */
const threadAnchorSelector = "[data-thread-anchor]";
const reachedClass = "is-reached";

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
          ScrollTrigger.create({
            trigger: step.querySelector(threadAnchorSelector),
            start: scrollScrub.reach,
            onEnter: () => {
              step.classList.add(reachedClass);
              arrival.play();
            },
            onLeaveBack: () => {
              step.classList.remove(reachedClass);
              arrival.reverse();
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
      <ScrollEntrance entrance="laid">
        <h2 id="how-title" className="section-title">
          {content.headingLead}{" "}
          <span className="title-emphasis">
            {content.headingEmphasis}
            <MarkerStroke />
          </span>
        </h2>
      </ScrollEntrance>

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
          {content.steps.map((step) => (
            <li key={step.title} className="work-step">
              <span className="step-marker" data-thread-anchor aria-hidden />
              <div className="step-body">
                <h3>{step.title}</h3>
                <div className="step-note">
                  <p>{step.description}</p>
                  <p className="step-example">{step.example}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
