"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, type ReactNode } from "react";
import PreferenceButtons from "@/components/PreferenceButtons";
import { MarkerStroke } from "@/components/ui/InkMarks";
import { heroContent } from "@/features/landing/content/hero";
import DeadlinePlanner from "@/features/landing/components/DeadlinePlanner";
import { gsap, useGSAP } from "@/lib/gsap";
import {
  entranceDistance,
  entranceTurnDeg,
  motionDuration,
  motionEase,
  motionQuery,
} from "@/lib/motion";
import { useLanguage } from "@/lib/preferences";
import { routes } from "@/lib/routes";
import { authContent } from "../content";
import "./auth.css";

/**
 * Frame shared by /login and /signup. The form sheet is "laid" on the desk
 * and the demo note "dropped" beside it, the same entrance vocabulary the
 * landing page uses for paper and stickers. The right column reuses the hero
 * planner so visitors can play with the core idea while they sign in.
 */
export default function AuthShell({ children }: { children: ReactNode }) {
  const language = useLanguage();
  const content = authContent[language];
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        const timeline = gsap.timeline({
          defaults: { duration: motionDuration.entrance, ease: motionEase.settle },
        });
        timeline
          .from(".auth-sheet", {
            y: entranceDistance.near,
            rotate: entranceTurnDeg.paper,
            autoAlpha: 0,
          })
          .from(
            ".demo-note",
            {
              y: -entranceDistance.far,
              rotate: entranceTurnDeg.sticker,
              autoAlpha: 0,
              ease: motionEase.drop,
            },
            "-=0.6",
          )
          .from(".auth-marker path", { drawSVG: "0%", duration: motionDuration.shift }, "-=0.5")
          .from(".auth-board", { x: entranceDistance.far, autoAlpha: 0 }, 0.15);
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className="auth-page">
      <header className="auth-bar">
        <Link href={routes.home} className="auth-home" aria-label={content.backHome}>
          <Image src="/citicho-logo.svg" alt="" width={96} height={32} preload />
        </Link>
        <PreferenceButtons />
      </header>

      <main className="auth-main">
        <div className="auth-column">{children}</div>
        <aside className="auth-board" aria-label={heroContent[language].planner.sampleLabel}>
          <DeadlinePlanner content={heroContent[language].planner} language={language} />
          <p className="auth-board-caption">{content.boardCaption}</p>
        </aside>
      </main>
    </div>
  );
}

export function AuthHeading({
  title,
  emphasis,
  intro,
}: {
  title: string;
  emphasis: string;
  intro: string;
}) {
  return (
    <div>
      <h1 className="auth-heading">
        {title}{" "}
        <span className="auth-heading-emphasis">
          {emphasis}
          <MarkerStroke className="auth-marker" />
        </span>
      </h1>
      <p className="auth-intro">{intro}</p>
    </div>
  );
}
