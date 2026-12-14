"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { EmptyNote } from "@/features/planner/components/primitives";
import { useLanguage, type Language } from "@/lib/preferences";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import type { CircleStatus, GroupDayState, MemberDayState } from "../domain/circle";
import type { SharingLevel } from "../domain/group";
import { socialContent } from "../content";

export type ChipStatus = CircleStatus | "solo";

const chipStyle: Record<ChipStatus, string | undefined> = {
  kept: "comfortable",
  at_risk: "busy",
  broken: "overload",
  resting: undefined,
  starting: undefined,
  solo: undefined,
};

/** Status as the same chip the workload uses. Always a word, never colour alone. */
export function CircleChip({ status, language }: { status: ChipStatus; language: Language }) {
  return (
    <span className="status-chip" data-status={chipStyle[status]}>
      {socialContent[language].status[status]}
    </span>
  );
}

export const dayDotStyles: Record<GroupDayState | MemberDayState, string> = {
  kept: "bg-comfortable",
  active: "bg-comfortable",
  rest: "border-dashed border-foreground/40 bg-transparent",
  missed: "bg-[color-mix(in_srgb,var(--foreground)_10%,var(--surface))]",
  repaired: "bg-[repeating-linear-gradient(45deg,var(--comfortable)_0_3px,var(--surface)_3px_6px)]",
  pending: "border-[2.5px] bg-[repeating-linear-gradient(-45deg,var(--secondary)_0_3px,var(--surface)_3px_6px)]",
  away: "border-transparent bg-transparent",
};

export function DayDot({ state, label, className }: { state: GroupDayState | MemberDayState; label: string; className?: string }) {
  return (
    <span
      data-social-dot
      title={label}
      className={cn("block aspect-square rounded-md border-[1.5px] border-foreground bg-surface", dayDotStyles[state], className)}
    >
      <span className="sr-only">{label}</span>
    </span>
  );
}

export const linkClass =
  "inline-flex min-h-11 items-center text-sm font-extrabold underline decoration-2 underline-offset-4";

/** The empty, unavailable and error states every social page shares. */
export function LoadNote({
  status,
  language,
  children,
}: {
  status: "unavailable" | "not_found" | "error";
  language: Language;
  children?: ReactNode;
}) {
  const states = socialContent[language].states;
  const note = status === "unavailable" ? states.unavailable : status === "not_found" ? states.notFound : states.loadFailed;
  return (
    <EmptyNote title={note.title} body={note.body}>
      {status === "not_found" ? (
        <Link href={routes.social} className={linkClass}>
          {states.notFound.back}
        </Link>
      ) : (
        children
      )}
    </EmptyNote>
  );
}

/** "2 Des, 09.20" in the person's language, from an ISO timestamp. */
export function formatStamp(timestamp: string, language: Language) {
  return new Intl.DateTimeFormat(language === "id" ? "id-ID" : "en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

export function formatTime(timestamp: string, language: Language) {
  return new Intl.DateTimeFormat(language === "id" ? "id-ID" : "en-GB", { hour: "2-digit", minute: "2-digit" }).format(
    new Date(timestamp),
  );
}

/** Same look as <Input>, for <select> and <textarea>. */
export const fieldClass =
  "w-full min-w-0 rounded-sm border-2 border-input bg-surface px-3 text-base text-foreground hover:border-foreground focus-visible:border-foreground md:text-sm";

/** Private / Basic / Detailed as three radio cards. Private is the default everywhere. */
export function SharingPicker({
  name,
  value,
  onChange,
  language,
  legend,
}: {
  name: string;
  value: SharingLevel;
  onChange: (value: SharingLevel) => void;
  language: Language;
  legend: string;
}) {
  const levels = socialContent[language].workload.level;
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1 text-sm font-bold">{legend}</legend>
      {(["private", "basic", "detailed"] as const).map((level) => (
        <label
          key={level}
          className={cn(
            "grid cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-start gap-3 rounded-sm border-2 border-input bg-surface p-3 hover:border-foreground",
            value === level && "border-foreground shadow-control",
          )}
        >
          <input
            type="radio"
            name={name}
            value={level}
            checked={value === level}
            onChange={() => onChange(level)}
            className="mt-1 size-4 accent-foreground"
          />
          <span className="grid gap-0.5">
            <span className="font-extrabold">{levels[level].name}</span>
            <span className="text-xs text-muted-foreground">{levels[level].body}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}

/** LoadNote for Server Components, which do not know the language. */
export function SocialLoadNote({ status }: { status: "unavailable" | "not_found" | "error" }) {
  return <LoadNote status={status} language={useLanguage()} />;
}
