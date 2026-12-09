"use client";

import type { CSSProperties, ReactNode } from "react";
import CardNav from "@/components/CardNav";
import { motionStagger } from "@/lib/motion";
import "./CardMenu.css";

export interface CardMenuLink {
  href: string;
  label: string;
  hint: string;
  background: string;
  ink: string;
}

interface CardMenuProps {
  ariaLabel: string;
  closeLabel: string;
  logo: ReactNode;
  logoLabel: string;
  logoHref: string;
  links: CardMenuLink[];
  currentHref?: string;
  controls?: ReactNode;
  cta: { label: string; href: string };
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const menuCardHeightPx = 96;
const menuMaxWidthPx = 1144;

const menuSkin = {
  "--cn-panel": "var(--surface)",
  "--cn-solid": "var(--surface)",
  "--cn-text": "var(--foreground)",
  "--cn-muted": "var(--muted-foreground)",
  "--cn-ring": "var(--ring)",
  "--cn-hover": "var(--paper)",
  "--cn-shadow": "3px 3px 0 var(--foreground)",
  "--cn-radius": "12px",
  "--cn-logo": "36px",
  "--cn-cta": "var(--secondary)",
  "--cn-cta-ink": "var(--secondary-foreground)",
  "--cn-cta-shadow": "2px 2px 0 var(--foreground)",
} as CSSProperties;

export default function CardMenu({
  ariaLabel,
  closeLabel,
  logo,
  logoLabel,
  logoHref,
  links,
  currentHref,
  controls,
  cta,
  onOpenChange,
  className,
}: CardMenuProps) {
  return (
    <CardNav
      className={["card-menu", className].filter(Boolean).join(" ")}
      ariaLabel={ariaLabel}
      closeLabel={closeLabel}
      logo={logo}
      logoAlt={logoLabel}
      logoHref={logoHref}
      currentHref={currentHref}
      controls={controls}
      cta={cta}
      onOpenChange={onOpenChange}
      items={links.map((link) => ({
        label: link.label,
        bgColor: link.background,
        textColor: link.ink,
        links: [{ label: link.hint, href: link.href }],
      }))}
      theme="light"
      surface="solid"
      openOn="click"
      cardEffect="rise"
      stagger={motionStagger.base}
      bounce={0}
      intro={false}
      maxWidth={menuMaxWidthPx}
      cardHeight={menuCardHeightPx}
      style={menuSkin}
    />
  );
}
