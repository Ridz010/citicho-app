"use client";

import ScrollEntrance from "@/components/ui/ScrollEntrance";
import CellWordmark from "../components/CellWordmark";
import { footerContent } from "../content/footer";
import { sectionIds } from "../content/localized";
import { useLanguage } from "@/lib/preferences";
import "./landing-footer.css";

export default function LandingFooter() {
  const content = footerContent[useLanguage()];

  return (
    <footer className="landing-footer">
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
