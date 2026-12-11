"use client";

import Link from "next/link";
import ExpandingStage from "@/components/ui/ExpandingStage";
import MottoRibbon from "@/components/ui/MottoRibbon";
import { Button } from "@/components/ui/button";
import { useSignedIn } from "@/features/auth/components/SessionHint";
import DemoAppPreview from "../components/DemoAppPreview";
import DemoSignIn from "../components/DemoSignIn";
import { demoBandContent } from "../content/demoBand";
import { sectionIds } from "../content/localized";
import { useLanguage } from "@/lib/preferences";
import { routes } from "@/lib/routes";
import "./demo-section.css";

/*
 * The motto ribbon is the pause before the call to action. Scrolling then
 * opens a tilted card into a full stage that shows the demo account's Today
 * page, with a paper panel on top that signs in to the real demo account.
 */
export default function DemoSection() {
  const language = useLanguage();
  const content = demoBandContent[language];
  const signedIn = useSignedIn();

  return (
    <section
      id={sectionIds.demo}
      tabIndex={-1}
      className="demo-section"
      aria-labelledby="demo-title"
    >
      <MottoRibbon
        className="demo-ribbon"
        text={content.motto}
        pauseLabel={content.pauseLabel}
        playLabel={content.playLabel}
      />
      <ExpandingStage
        className="demo-stage"
        media={<DemoAppPreview content={content.preview} />}
      >
        <div className="demo-panel">
          <h2 id="demo-title">{content.heading}</h2>
          <p>{content.body}</p>
          <div className="demo-panel-actions">
            {signedIn ? (
              <Button asChild size="lg" className="min-h-11">
                <Link href={routes.dashboard}>{content.dashboardAction}</Link>
              </Button>
            ) : (
              <>
                <DemoSignIn
                  label={content.action}
                  pendingLabel={content.pending}
                  variant="default"
                />
                <Link href={routes.login} className="demo-panel-link">
                  {content.credentialsLink}
                </Link>
              </>
            )}
          </div>
        </div>
      </ExpandingStage>
    </section>
  );
}
