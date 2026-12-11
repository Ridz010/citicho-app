"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import BrandLogo from "@/components/BrandLogo";
import PreferenceButtons from "@/components/PreferenceButtons";
import { MarkerStroke } from "@/components/ui/InkMarks";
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
 * Frame shared by /login and /signup. Unlike the landing page it has one job,
 * the form, so it is a single centred column with no planner preview. The
 * form sheet is laid on the desk, the demo note drops under it and the marker
 * draws under the heading: the same entrance vocabulary as the landing page.
 */
export default function AuthShell({ children }: { children: ReactNode }) {
  const content = authContent[useLanguage()];
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        gsap
          .timeline({
            defaults: { duration: motionDuration.entrance, ease: motionEase.settle },
          })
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
          .from(".auth-marker path", { drawSVG: "0%", duration: motionDuration.shift }, "-=0.5");
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className="auth-page">
      <header className="auth-bar">
        <Link href={routes.home} className="auth-home" aria-label={content.backHome}>
          <BrandLogo width={96} height={32} preload />
        </Link>
        <PreferenceButtons />
      </header>

      <main className="auth-main">
        <div className="auth-column">{children}</div>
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
