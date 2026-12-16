"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { PiQuestionBold, PiXBold } from "react-icons/pi";
import { useLanguage } from "@/lib/preferences";
import { cn } from "@/lib/utils";
import { helpContent, type HelpContent } from "../help-content";

/**
 * A small "?" beside a number or a map. It opens a short explanation in
 * place, with a link to the guide section; Escape or a click outside closes
 * it and focus returns to the button.
 */
export default function HelpTip({ topic, className }: { topic: keyof HelpContent["topics"]; className?: string }) {
  const content = helpContent[useLanguage()];
  const item = content.topics[topic];
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    function onPointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <span ref={rootRef} className={cn("relative inline-flex align-middle", className)}>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={content.open(item.title)}
        onClick={() => setOpen((value) => !value)}
        className="inline-grid size-8 place-items-center rounded-full border-2 border-foreground bg-surface text-sm hover:bg-accent focus-visible:outline-3 focus-visible:outline-ring"
      >
        <PiQuestionBold aria-hidden />
      </button>
      {open && (
        <span
          id={panelId}
          role="note"
          className="absolute top-full left-0 z-30 mt-2 grid w-[min(18rem,80vw)] gap-2 rounded-sm border-2 border-foreground bg-surface p-3 text-left text-sm font-normal tracking-normal normal-case shadow-control motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95"
        >
          <span className="flex items-start justify-between gap-2">
            <span className="font-extrabold">{item.title}</span>
            <button type="button" aria-label={content.close} className="inline-grid size-6 place-items-center" onClick={() => setOpen(false)}>
              <PiXBold aria-hidden />
            </button>
          </span>
          <span className="leading-relaxed">{item.body}</span>
          <Link href={item.href} className="text-xs font-extrabold underline underline-offset-4">
            {content.more}
          </Link>
        </span>
      )}
    </span>
  );
}
