"use client";

import Link from "next/link";
import { useRef } from "react";
import { useParallax } from "@/hooks/useParallax";
import { gsap, useGSAP } from "@/lib/gsap";
import {
  entranceDistance,
  motionDuration,
  motionEase,
  motionQuery,
  motionStagger,
} from "@/lib/motion";
import DeadlinePlanner from "../components/DeadlinePlanner";
import { Button } from "@/components/ui/button";
import { useSignedIn } from "@/features/auth/components/SessionHint";
import DemoSignIn from "../components/DemoSignIn";
import StickerField from "../components/StickerField";
import { heroContent } from "../content/hero";
import { ClockDoodle } from "../illustrations/Doodles";
import { sectionIds } from "../content/localized";
import { HintArrow, MarkerStroke } from "@/components/ui/InkMarks";
import { flightStopProps } from "../model/flight";
import { useLanguage } from "@/lib/preferences";
import { routes } from "@/lib/routes";
import "./landing-hero.css";

const markerDrawDelaySeconds = 0.55;
/** One full sweep of the minute hand: an hour passing while the clock lands. */
const minuteSweepDeg = 360;
const hourSweepDeg = 30;
const clockPivot = "60 64";

/*
 * The marker underlines "cicil" once, the planner splits the six-hour task
 * into days (the product's core idea), the yellow back sheet drifts with the
 * scroll, and the paper plane takes off from the planner's corner.
 */
export default function LandingHero() {
  const language = useLanguage();
  const content = heroContent[language];
  const signedIn = useSignedIn();
  const heroRef = useRef<HTMLElement>(null);
  // Keep the clock glued to the last word so it never wraps onto its own line.
  const titleBreak = content.titleLine.lastIndexOf(" ");
  const titleHead = content.titleLine.slice(0, titleBreak + 1);
  const titleTail = content.titleLine.slice(titleBreak + 1);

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

        gsap
          .timeline({ delay: motionDuration.press })
          .from(".clock-doodle [data-draw]", {
            drawSVG: "0%",
            duration: motionDuration.shift,
            ease: motionEase.settle,
            stagger: motionStagger.tight,
          })
          .from(".clock-face-fill", { autoAlpha: 0, duration: motionDuration.settle }, "-=0.3")
          .from(
            ".clock-minute",
            {
              rotation: -minuteSweepDeg,
              svgOrigin: clockPivot,
              duration: motionDuration.entrance * 1.5,
              ease: motionEase.shift,
            },
            "<",
          )
          .from(
            ".clock-hour",
            {
              rotation: -hourSweepDeg,
              svgOrigin: clockPivot,
              duration: motionDuration.entrance * 1.5,
              ease: motionEase.shift,
            },
            "<",
          )
          .to(".clock-doodle", {
            keyframes: { rotation: [0, -10, 9, -6, 4, 0] },
            transformOrigin: "50% 60%",
            duration: motionDuration.shift,
            ease: motionEase.linear,
          });

        gsap
          .timeline({ delay: motionDuration.entrance })
          .from(".hero-hint", {
            y: -entranceDistance.near,
            rotation: -12,
            autoAlpha: 0,
            duration: motionDuration.settle,
            ease: motionEase.slap,
          })
          .from(".hint-arrow path", {
            drawSVG: "0%",
            duration: motionDuration.shift,
            ease: motionEase.settle,
          }, "-=0.2");
      });
      return () => media.revert();
    },
    { scope: heroRef, dependencies: [language], revertOnUpdate: true },
  );
  useParallax(heroRef, [language]);

  return (
    <section
      ref={heroRef}
      id={sectionIds.home}
      tabIndex={-1}
      className="landing-hero"
      aria-labelledby="hero-title"
    >
      <StickerField
        items={[
          { kind: "bulb", at: { top: "1rem", left: "41%" }, size: 5.5, rotate: -10, wide: true },
          { kind: "sparkle", at: { top: "-0.25rem", right: "-1rem" }, size: 3.75, rotate: 8 },
          { kind: "smile", at: { bottom: "1.5rem", left: "38%" }, size: 3, rotate: -6, wide: true },
          { kind: "burst", at: { bottom: "-1.75rem", right: "38%" }, size: 4, rotate: 14, wide: true },
        ]}
      />
      <div className="hero-copy">
        <h1 id="hero-title" className="hero-headline">
          <span className="hero-line">
            {titleHead}
            <span className="hero-nowrap">
              {titleTail}
              <ClockDoodle className="doodle clock-doodle hero-clock" />
            </span>
          </span>{" "}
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
          {signedIn ? (
            <Button asChild variant="secondary" size="lg" className="min-h-11">
              <Link href={routes.dashboard}>{content.dashboardAction}</Link>
            </Button>
          ) : (
            <>
              <DemoSignIn label={content.demoAction} pendingLabel={content.demoPending} />
              <Link href={routes.signup} className="hero-text-link">
                {content.signUpAction}
              </Link>
            </>
          )}
        </div>
      </div>
      <div className="hero-planner">
        <span className="hero-paper" data-depth="far" aria-hidden />
        <span className="hero-flight-stop" aria-hidden {...flightStopProps("start")} />
        <p className="hero-hint" aria-hidden>
          {content.planner.hint}
          <HintArrow />
        </p>
        <DeadlinePlanner content={content.planner} language={language} />
      </div>
    </section>
  );
}
