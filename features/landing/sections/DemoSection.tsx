"use client";

import Link from "next/link";
import DemoSignIn from "../components/DemoSignIn";
import { demoBandContent } from "../content/demoBand";
import { sectionIds } from "../content/localized";
import { useLanguage } from "@/lib/preferences";
import { routes } from "@/lib/routes";
import "./demo-section.css";

/* The one inverted block on the page: it marks the point where reading stops
   and trying starts. It signs in to the real demo account. */
export default function DemoSection() {
  const content = demoBandContent[useLanguage()];

  return (
    <section
      id={sectionIds.demo}
      tabIndex={-1}
      className="demo-section"
      aria-labelledby="demo-title"
    >
      <div className="demo-panel">
        <div>
          <h2 id="demo-title">{content.heading}</h2>
          <p>{content.body}</p>
        </div>
        <div className="demo-panel-actions">
          <DemoSignIn label={content.action} pendingLabel={content.pending} />
          <Link href={routes.login} className="demo-panel-link">
            {content.credentialsLink}
          </Link>
        </div>
      </div>
    </section>
  );
}
