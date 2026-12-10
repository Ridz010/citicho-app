"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import BrandLogo from "@/components/BrandLogo";
import PreferenceButtons from "@/components/PreferenceButtons";
import { MarkerStroke } from "@/components/ui/InkMarks";
import { useLanguage } from "@/lib/preferences";
import { routes } from "@/lib/routes";
import { authContent } from "../content";
import "./auth.css";

/**
 * Frame shared by /login and /signup. Unlike the landing page it has one job,
 * the form, so it is a single centred column on a quiet desk: no planner
 * preview, no scroll motion. The demo note sits under the form as the second
 * choice.
 */
export default function AuthShell({ children }: { children: ReactNode }) {
  const content = authContent[useLanguage()];

  return (
    <div className="auth-page">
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
