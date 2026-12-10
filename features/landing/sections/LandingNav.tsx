"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import CardMenu, { type CardMenuLink } from "@/components/ui/CardMenu";
import { useActiveSection } from "@/hooks/useActiveSection";
import { useHideOnScroll } from "@/hooks/useHideOnScroll";
import PreferenceToggles from "../components/PreferenceToggles";
import { sectionIds } from "../content/localized";
import {
  navigationContent,
  trackedSectionIds,
  type NavigationTone,
} from "../content/navigation";
import { useLanguage } from "@/lib/preferences";
import { routes } from "@/lib/routes";
import "./landing-nav.css";

const toneColors: Record<NavigationTone, { background: string; ink: string }> =
  {
    accent: { background: "var(--accent)", ink: "var(--midnight-mirage)" },
    paper: { background: "var(--paper)", ink: "var(--foreground)" },
    comfortable: {
      background: "var(--comfortable)",
      ink: "var(--midnight-mirage)",
    },
    surface: { background: "var(--surface)", ink: "var(--foreground)" },
  };

const homeHref = `#${sectionIds.home}`;
const accountHref = routes.login;

function BrandLogo() {
  return (
    <Image
      src="/citicho-logo.svg"
      alt=""
      width={120}
      height={40}
      preload
      className="brand-logo"
    />
  );
}

export default function LandingNav() {
  const content = navigationContent[useLanguage()];
  const headerRef = useRef<HTMLElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const activeId = useActiveSection(trackedSectionIds);
  const currentHref = activeId ? `#${activeId}` : homeHref;
  useHideOnScroll(headerRef, menuOpen);

  const menuLinks: CardMenuLink[] = content.links.map((link) => ({
    href: `#${link.id}`,
    label: link.label,
    hint: link.hint,
    ...toneColors[link.tone],
  }));

  return (
    <header ref={headerRef} className="landing-header">
      <div className="landing-bar">
        <a
          href={homeHref}
          className="brand-link"
          aria-label={content.homeLabel}
        >
          <BrandLogo />
        </a>
        <nav aria-label={content.ariaLabel} className="landing-links">
          <ul>
            {content.links.map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  aria-current={activeId === link.id ? "location" : undefined}
                >
                  <span className="nav-slot" aria-hidden />
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="landing-tools">
          <PreferenceToggles content={content} />
          <Button asChild variant="secondary" className="min-h-11 px-5">
            <a href={accountHref}>{content.accountLabel}</a>
          </Button>
        </div>
      </div>
      <CardMenu
        className="landing-menu"
        ariaLabel={content.ariaLabel}
        closeLabel={content.closeLabel}
        logo={<BrandLogo />}
        logoLabel={content.homeLabel}
        logoHref={homeHref}
        links={menuLinks}
        currentHref={currentHref}
        controls={<PreferenceToggles content={content} />}
        cta={{ label: content.accountLabel, href: accountHref }}
        onOpenChange={setMenuOpen}
      />
    </header>
  );
}
