"use client";

import Link from "next/link";
import { PiCoffeeBold, PiHeartbeatBold, PiWarningBold } from "react-icons/pi";
import type { Language } from "@/lib/preferences";
import { routes } from "@/lib/routes";
import { formatDayMonth, formatHours } from "../content";
import { sessionBlocks, type WellbeingAlert } from "../domain/wellbeing";
import type { PlannerSnapshot } from "../server/queries";
import { wellbeingContent } from "../wellbeing-content";

const linkClass =
  "inline-flex min-h-11 items-center text-sm font-extrabold underline underline-offset-4 hover:decoration-2";

const formatRating = (value: number, language: Language) =>
  value.toLocaleString(language === "en" ? "en-US" : "id-ID", { maximumFractionDigits: 1 });

/**
 * Wellbeing notes on the Today page, on one sheet beside today's plan so
 * the plan keeps the focus: warnings first (each with its cause and one
 * fix), then the break plan for today. Unplanned work is left to the list
 * further down, which already shows each task.
 */
export default function CareNotes({ snapshot, language }: { snapshot: PlannerSnapshot; language: Language }) {
  const content = wellbeingContent[language];
  const alerts = snapshot.alerts.filter((alert) => alert.kind !== "unplanned_work");
  const todayMinutes = snapshot.schedule.days[0]?.scheduledMinutes ?? 0;
  const { focusMinutes, breakMinutes } = snapshot.profile;
  const blocks = todayMinutes > 0 ? sessionBlocks(todayMinutes, focusMinutes, breakMinutes) : [];
  const sessions = blocks.filter((block) => block.kind === "focus").length;
  const longBreaks = blocks.filter((block) => block.kind === "break" && block.long).length;
  const hasPlan = snapshot.deadlines.length > 0;

  if (!hasPlan) return null;

  return (
    <section aria-labelledby="care-title" className={alerts.length ? "paper-plain care-sheet" : "paper-plain"} data-warning={alerts.length ? "" : undefined}>
      <h2 id="care-title" className="sheet-title">
        {content.title}
      </h2>
      <ul className="ledger mt-2">
      {alerts.map((alert) => (
        <AlertNote key={alert.kind} alert={alert} language={language} />
      ))}
      {sessions > 0 && (
        <li className="care-note">
          <PiCoffeeBold aria-hidden className="mt-0.5 size-5" />
          <div className="min-w-0">
            <p className="font-bold">{content.breaks.title}</p>
            <p className="text-sm leading-relaxed">
              {content.breaks.body(sessions, focusMinutes, breakMinutes, longBreaks)}{" "}
              <span className="text-muted-foreground">{content.breaks.hint}</span>
            </p>
          </div>
        </li>
      )}
      {alerts.length === 0 && sessions === 0 && (
        <li className="care-note">
          <PiHeartbeatBold aria-hidden className="mt-0.5 size-5" />
          <div className="min-w-0">
            <p className="font-bold">{content.allClear.title}</p>
            <p className="text-sm leading-relaxed">{content.allClear.body}</p>
          </div>
        </li>
      )}
      </ul>
    </section>
  );
}

function AlertNote({ alert, language }: { alert: WellbeingAlert; language: Language }) {
  const content = wellbeingContent[language];
  let title: string;
  let body: string;
  let action: { href: string; label: string } | null = null;

  switch (alert.kind) {
    case "heavy_today":
      title = content.heavyToday.title(alert.score);
      body = content.heavyToday.body;
      action = { href: routes.settings, label: content.heavyToday.action };
      break;
    case "overloaded_week":
      title = content.overloadedWeek.title(formatDayMonth(alert.weekStart, language), alert.score);
      body = content.overloadedWeek.body;
      action = { href: routes.schedule, label: content.overloadedWeek.action };
      break;
    case "unplanned_work":
      title = content.unplanned.title(formatHours(alert.minutes, language));
      body = content.unplanned.body;
      action = { href: routes.deadlines, label: content.unplanned.action };
      break;
    case "heavy_streak":
      title = content.heavyStreak.title(alert.days);
      body = content.heavyStreak.body;
      break;
    case "feeling_heavier":
      title = content.feelingHeavier.title;
      body = content.feelingHeavier.body(formatRating(alert.from, language), formatRating(alert.to, language));
      action = { href: routes.settings, label: content.feelingHeavier.action };
      break;
    case "no_rest_day":
      title = content.noRestDay.title;
      body = content.noRestDay.body;
      action = { href: routes.settings, label: content.noRestDay.action };
      break;
  }

  return (
    <li className="care-note" data-tone="warning">
      <PiWarningBold aria-hidden className="mt-0.5 size-5" />
      <div className="min-w-0">
        <p className="font-bold">{title}</p>
        <p className="text-sm leading-relaxed">{body}</p>
        {action && (
          <Link href={action.href} className={linkClass}>
            {action.label}
          </Link>
        )}
      </div>
    </li>
  );
}
