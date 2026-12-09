"use client";

import ScrollReveal from "@/components/ScrollReveal";
import { motionStagger } from "@/lib/motion";

interface InkRevealProps {
  text: string;
  className?: string;
}

const restingInkOpacity = 0.2;
const inkCompleteAt = "center 62%";

export default function InkReveal({ text, className }: InkRevealProps) {
  return (
    <ScrollReveal
      containerClassName={["ink-reveal", className].filter(Boolean).join(" ")}
      textClassName="ink-reveal-text"
      effect="fade"
      mode="scrub"
      splitBy="words"
      enableBlur={false}
      baseRotation={0}
      baseOpacity={restingInkOpacity}
      stagger={motionStagger.base}
      highlightColor="var(--primary)"
      wordAnimationEnd={inkCompleteAt}
    >
      {text}
    </ScrollReveal>
  );
}
