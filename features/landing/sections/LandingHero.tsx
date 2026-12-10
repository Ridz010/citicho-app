"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { motionDuration, motionEase, motionQuery } from "@/lib/motion";
import DeadlinePlanner from "../components/DeadlinePlanner";
import DemoSignIn from "../components/DemoSignIn";
import { heroContent } from "../content/hero";
import { sectionIds } from "../content/localized";
import { HintArrow, MarkerStroke } from "@/components/ui/InkMarks";
import { useLanguage } from "@/lib/preferences";
import { routes } from "@/lib/routes";
import "./landing-hero.css";

const markerDrawDelaySeconds = 0.55;

/*
 * Motion here has one job each: the marker underlines the word "cicil" once,
 * and the planner splits the six-hour task into days (the product's core idea).
 * Nothing in the hero floats or follows the scroll.
 */
export default function LandingHero() {
  const language = useLanguage();
  const content = heroContent[language];
  const heroRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        gsap.from(".hero-emphasis .marker-stroke path", {
          drawSVG: "0%",
          delay: markerDrawDelaySeconds,
          duration: motionDuration.shift,
          ease: motionEase.settle,
        });
      });
      return () => media.revert();
    },
    { scope: heroRef, dependencies: [language], revertOnUpdate: true },
  );

  return (
    <section
      ref={heroRef}
      id={sectionIds.home}
      tabIndex={-1}
      className="landing-hero"
      aria-labelledby="hero-title"
    >
      <div className="hero-copy">
        <h1 id="hero-title" className="hero-headline">
          <span className="hero-line">{content.titleLine}</span>{" "}
          <span className="hero-line">
            {content.leadLine}{" "}
            <span className="hero-emphasis">
              {content.emphasis}
              <MarkerStroke />
            </span>
          </span>
        </h1>
        <p className="hero-body">{content.body}</p>
        <div className="hero-actions">
          <DemoSignIn label={content.demoAction} pendingLabel={content.demoPending} />
          <Link href={routes.signup} className="hero-text-link">
            {content.signUpAction}
          </Link>
        </div>
      </div>
      <div className="hero-planner">
        <p className="hero-hint" aria-hidden>
          {content.planner.hint}
          <HintArrow />
        </p>
        <DeadlinePlanner content={content.planner} language={language} />
      </div>
    </section>
  );
}
