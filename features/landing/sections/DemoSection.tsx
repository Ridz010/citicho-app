"use client";

import ExpandingStage from "@/components/ui/ExpandingStage";
import { Button } from "@/components/ui/button";
import MottoRibbon from "@/components/ui/MottoRibbon";
import DemoBackdrop from "../components/DemoBackdrop";
import { useDemoDialog } from "../components/DemoDialog";
import { demoContent } from "../content/demo";
import { demoBandContent } from "../content/demoBand";
import { sectionIds } from "../content/localized";
import { useLanguage } from "@/lib/preferences";
import "./demo-section.css";

export default function DemoSection() {
  const language = useLanguage();
  const content = demoBandContent[language];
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
      <ExpandingStage
        className="demo-stage"
        media={<DemoBackdrop content={demoContent[language]} />}
      >
        <div className="demo-panel">
          <h2 id="demo-title">{content.heading}</h2>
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
      </ExpandingStage>
    </section>
  );
}
