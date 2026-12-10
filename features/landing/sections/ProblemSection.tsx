"use client";

import { useRef } from "react";
import InkReveal from "@/components/ui/InkReveal";
import { useParallax } from "@/hooks/useParallax";
import { gsap, useGSAP } from "@/lib/gsap";
import {
  entranceDistance,
  entranceTurnDeg,
  motionDuration,
  motionEase,
  motionQuery,
  motionStagger,
  scrollStart,
} from "@/lib/motion";
import { sectionIds } from "../content/localized";
import { problemContent } from "../content/problem";
import { flightStopProps } from "../model/flight";
import { useLanguage } from "@/lib/preferences";
import "./problem-section.css";

export default function ProblemSection() {
  const language = useLanguage();
  const content = problemContent[language];
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        gsap.from(".problem-pileup li", {
          y: -entranceDistance.far,
          rotation: entranceTurnDeg.sticker,
          autoAlpha: 0,
          duration: motionDuration.entrance,
          ease: motionEase.drop,
          stagger: motionStagger.loose,
          scrollTrigger: {
            trigger: ".problem-pileup",
            start: scrollStart.enter,
            once: true,
          },
        });
      });
      return () => media.revert();
    },
    { scope: sectionRef, dependencies: [language], revertOnUpdate: true },
  );

  useParallax(sectionRef, [language]);

  return (
    <section
      ref={sectionRef}
      id={sectionIds.problem}
      className="problem-section"
      aria-label={content.label}
    >
      <span
        className="problem-flight-stop"
        aria-hidden
        {...flightStopProps("via")}
      />
      <p className="section-tag">{content.label}</p>
      <InkReveal text={content.statement} className="problem-statement" />
      <ul className="problem-pileup" data-depth="far">
        {content.pileUp.map((item) => (
          <li key={item.task}>
            {item.task}
            <span>{item.due}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
