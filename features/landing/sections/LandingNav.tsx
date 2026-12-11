"use client";

import { useRef, useState } from "react";
import BrandLogo from "@/components/BrandLogo";
import { Button } from "@/components/ui/button";
import CardMenu, { type CardMenuLink } from "@/components/ui/CardMenu";
import { useActiveSection } from "@/hooks/useActiveSection";
import { useHideOnScroll } from "@/hooks/useHideOnScroll";
import { useSignedIn } from "@/features/auth/components/SessionHint";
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
function NavLogo() {
  return <BrandLogo width={120} height={40} preload />;
}

export default function LandingNav() {
  const content = navigationContent[useLanguage()];
  const headerRef = useRef<HTMLElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const signedIn = useSignedIn();
  const account = signedIn
    ? { label: content.dashboardLabel, href: routes.dashboard }
    : { label: content.accountLabel, href: routes.login };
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
          <NavLogo />
        </a>
        <nav aria-label={content.ariaLabel} className="landing-links">
          <ul>
            {content.links.map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  aria-current={activeId === link.id ? "location" : undefined}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="landing-tools">
          <PreferenceToggles content={content} />
          <Button asChild variant="secondary" className="min-h-11 px-5">
            <a href={account.href}>{account.label}</a>
          </Button>
        </div>
      </div>
      <CardMenu
        className="landing-menu"
        ariaLabel={content.ariaLabel}
        closeLabel={content.closeLabel}
        logo={<NavLogo />}
        logoLabel={content.homeLabel}
        logoHref={homeHref}
        links={menuLinks}
        currentHref={currentHref}
        controls={<PreferenceToggles content={content} />}
        cta={account}
        onOpenChange={setMenuOpen}
      />
    </header>
  );
}
