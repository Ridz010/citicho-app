"use client";

import { Button } from "@/components/ui/button";
import MottoRibbon from "@/components/ui/MottoRibbon";
import { useDemoDialog } from "../components/DemoDialog";
import { demoBandContent } from "../content/demoBand";
import { sectionIds } from "../content/localized";
import { useLanguage } from "../preferences";
import "./demo-section.css";

export default function DemoSection() {
  const content = demoBandContent[useLanguage()];
  const { openDemo } = useDemoDialog();

  return (
    <section
      id={sectionIds.demo}
      className="demo-section"
      aria-labelledby="demo-title"
    >
      <MottoRibbon
        className="demo-ribbon"
        text={content.motto}
        pauseLabel={content.pauseLabel}
        playLabel={content.playLabel}
      />
      <div className="demo-panel">
        <h2 id="demo-title">{content.heading}</h2>
        <div className="demo-panel-body">
          <p>{content.body}</p>
          <Button
            variant="secondary"
            size="lg"
            className="min-h-11"
            onClick={openDemo}
          >
            {content.action}
          </Button>
          <p className="demo-panel-note">{content.note}</p>
        </div>
      </div>
    </section>
  );
}
