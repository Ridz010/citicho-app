"use client";

import { useRef } from "react";
import ScrollEntrance from "@/components/ui/ScrollEntrance";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import {
  motionDuration,
  motionEase,
  motionQuery,
  motionStagger,
  scrollStart,
} from "@/lib/motion";
import CellWordmark from "../components/CellWordmark";
import { footerContent } from "../content/footer";
import { sectionIds } from "../content/localized";
import { useLanguage } from "@/lib/preferences";
import "./landing-footer.css";

/*
 * The closing line is written in word by word, like the section titles, and
 * the cell wordmark rises under it.
 */
export default function LandingFooter() {
  const language = useLanguage();
  const content = footerContent[language];
  const footerRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const closing = footerRef.current?.querySelector<HTMLElement>(".footer-closing");
      if (!closing) return;
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        const split = SplitText.create(closing, { type: "words", mask: "words" });
        gsap.from(split.words, {
          yPercent: 110,
          rotation: 4,
          duration: motionDuration.shift,
          ease: motionEase.settle,
          stagger: motionStagger.base,
          scrollTrigger: { trigger: closing, start: scrollStart.enter, once: true },
        });
        return () => split.revert();
      });
      return () => media.revert();
    },
    { scope: footerRef, dependencies: [language], revertOnUpdate: true },
  );

  return (
    <footer ref={footerRef} className="landing-footer">
      <div className="landing-footer-inner">
        <div className="footer-top">
          <p className="footer-closing">{content.closingLine}</p>
          <nav aria-label={content.navLabel} className="footer-nav">
            <ul>
              {content.links.map((link) => (
                <li key={link.id}>
                  <a href={`#${link.id}`}>{link.label}</a>
                </li>
              ))}
            </ul>
            <a href={`#${sectionIds.home}`} className="footer-top-link">
              {content.backToTop}
            </a>
          </nav>
        </div>
        <ScrollEntrance entrance="rise">
          <CellWordmark
            className="footer-wordmark"
            label={content.wordmarkLabel}
          />
        </ScrollEntrance>
        <div className="footer-base">
          <p>{content.credit}</p>
          <p className="footer-hint" aria-hidden="true">
            {content.touchHint}
          </p>
        </div>
      </div>
    </footer>
  );
}
