"use client";

import Link from "next/link";
import { useRef } from "react";
import { StatusChip } from "@/features/planner/components/primitives";
import { formatDate, formatDayMonth, formatHours, plannerContent } from "@/features/planner/content";
import { isoWeekday } from "@/features/planner/domain/dates";
import { gsap, useGSAP } from "@/lib/gsap";
import { motionDuration, motionEase, motionQuery, motionStagger } from "@/lib/motion";
import { useLanguage, type Language } from "@/lib/preferences";
import type { WorkloadStatus } from "@/lib/workload";
import { cn } from "@/lib/utils";
import { socialContent } from "../content";
import type { GroupInsight, MemberWorkload, SharedDay } from "../domain/workload-map";
import type { GroupWorkload, MemberWorkloadEntry } from "../server/workload";
import { socialUxContent } from "../ux-content";
import { FriendAvatar } from "./illustrations";
import { linkClass } from "./shared";

const statusFill: Record<WorkloadStatus, string> = {
  comfortable: "bg-comfortable",
  busy: "bg-busy",
  overload: "bg-overload text-overload-foreground",
};

/**
 * Peta Beban, personal and group. Every number is the member's own Workload
 * Engine result; the group view lists people by name in each bucket, so an
 * overloaded member is never averaged away. Read only: nothing here changes
 * anyone's schedule.
 */
export default function GroupWorkloadView({ workload, settingsHref }: { workload: GroupWorkload; settingsHref: string }) {
  const language = useLanguage();
  const content = socialContent[language].workload;
  const nameOf = (userId: string) => {
    const member = workload.members.find((item) => item.userId === userId);
    return member?.isMe ? socialContent[language].you : (member?.name ?? socialContent[language].someone);
  };

  return (
    <div className="grid gap-6">
      <p className="text-sm text-muted-foreground">{content.intro}</p>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className="paper-sheet" data-focus aria-labelledby="group-map-title">
          <h2 id="group-map-title" className="sheet-title">
            {content.groupTitle}
          </h2>
          <p className="sheet-intro">{content.groupIntro}</p>
          <Insights insights={workload.insights} nameOf={nameOf} language={language} />
          <WorkloadMatrix workload={workload} language={language} />
          <p className="mt-4 text-xs font-bold text-muted-foreground">{content.readOnly}</p>
        </section>

        <div className="grid gap-6">
          <section className="paper-plain" aria-labelledby="my-map-title">
            <h2 id="my-map-title" className="sheet-title">
              {content.mineTitle}
            </h2>
            <p className="sheet-intro">{content.mineIntro}</p>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-sm font-bold">
              {content.mySharing(content.level[workload.mySharing].name)}
              <Link href={settingsHref} className={linkClass}>
                {content.changeSharing}
              </Link>
            </p>
            <MemberMap workload={workload.mine} language={language} />
          </section>
        </div>
      </div>

      <section className="paper-plain" aria-labelledby="members-map-title">
        <h2 id="members-map-title" className="sheet-title">
          {content.membersTitle}
        </h2>
        <ul className="mt-3 grid gap-3 md:grid-cols-2">
          {workload.members.map((member, index) => (
            <MemberCard key={member.userId} member={member} index={index} language={language} />
          ))}
        </ul>
      </section>
    </div>
  );
}

/**
 * One row per member, one column per week (plus today): the Skor Beban in a
 * coloured cell, the status word under it, so members compare at a glance
 * and nothing depends on colour alone. Private members show "Tertutup".
 */
function WorkloadMatrix({ workload, language }: { workload: GroupWorkload; language: Language }) {
  const ux = socialUxContent[language].workload;
  const you = socialContent[language].you;
  const rootRef = useRef<HTMLDivElement>(null);
  const weeks = workload.distribution.map((week) => week.weekStart);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        gsap.from("[data-cell]", {
          autoAlpha: 0,
          scale: 0.85,
          duration: motionDuration.settle,
          ease: motionEase.drop,
          stagger: motionStagger.tight,
        });
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className="mt-4 grid gap-3">
      <div className="grid gap-1">
        <h3 className="text-sm font-extrabold">{ux.matrixTitle}</h3>
        <p className="text-xs text-muted-foreground">{ux.matrixIntro}</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[34rem] border-separate border-spacing-1 text-sm">
          <thead>
            <tr>
              <th scope="col" className="text-left text-xs font-extrabold">
                {ux.member}
              </th>
              <th scope="col" className="text-center text-xs font-extrabold">
                {ux.today}
              </th>
              {weeks.map((week) => (
                <th key={week} scope="col" className="text-center text-xs font-extrabold whitespace-nowrap">
                  {ux.week(formatDayMonth(week, language))}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {workload.members.map((member, index) => (
              <tr key={member.userId}>
                <th scope="row" className="min-w-32 pr-2 text-left align-middle font-bold">
                  <span className="flex items-center gap-2">
                    <FriendAvatar name={member.name} index={index} me={member.isMe} size="sm" />
                    <span className="break-words">{member.isMe ? `${member.name} (${you})` : member.name}</span>
                  </span>
                </th>
                <td>
                  <ScoreCell language={language} score={member.today?.score ?? null} state={member.today?.status ?? null} shared={member.shared} />
                </td>
                {weeks.map((weekStart) => {
                  const week = member.weeks.find((item) => item.weekStart === weekStart);
                  return (
                    <td key={weekStart}>
                      <ScoreCell language={language} score={week?.score ?? null} state={week?.status ?? null} shared={member.shared} />
                    </td>
                  );
                })}
              </tr>
            ))}
            <tr>
              <th scope="row" className="pr-2 text-left text-xs font-bold text-muted-foreground">
                {ux.medianRow}
              </th>
              <td />
              {workload.distribution.map((week) => (
                <td key={week.weekStart} className="text-center text-xs font-bold text-muted-foreground tabular-nums">
                  {week.median ?? "—"}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div className="grid gap-1.5">
        <p className="text-xs font-extrabold">{ux.legendTitle}</p>
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-bold">
          {(["comfortable", "busy", "overload"] as const).map((key) => (
            <li key={key} className="inline-flex items-center gap-1.5">
              <span aria-hidden className={cn("size-3.5 rounded-sm border-2 border-foreground", statusFill[key])} />
              {ux.legend[key]}
            </li>
          ))}
          <li className="inline-flex items-center gap-1.5">
            <span aria-hidden className="size-3.5 rounded-sm border-2 border-foreground bg-surface" />
            {ux.legend.none}
          </li>
          <li className="inline-flex items-center gap-1.5">
            <span aria-hidden className="size-3.5 rounded-sm border-2 border-dashed border-input" />
            {ux.legend.hidden}
          </li>
        </ul>
        <p className="text-xs text-muted-foreground">{ux.scoreHelp}</p>
      </div>
    </div>
  );
}

function ScoreCell({ score, state, shared, language }: { score: number | null; state: WorkloadStatus | null; shared: boolean; language: Language }) {
const ux = socialUxContent[language].workload;
const status = plannerContent[language].status;
  if (!shared) {
    return (
      <span data-cell className="grid min-h-12 place-items-center rounded-sm border-2 border-dashed border-input px-1 text-[0.7rem] font-bold text-muted-foreground">
        {ux.hiddenCell}
      </span>
    );
  }
  if (state === null || score === null) {
    return (
      <span data-cell className="grid min-h-12 place-items-center rounded-sm border-2 border-foreground bg-surface text-sm font-bold text-muted-foreground" title={ux.legend.none}>
        {ux.noneCell}
      </span>
    );
  }
  return (
    <span data-cell className={cn("grid min-h-12 place-items-center rounded-sm border-2 border-foreground px-1 leading-tight", statusFill[state])}>
      <span className="font-heading text-lg tabular-nums">{score}</span>
      <span className="text-[0.65rem] font-extrabold">{status[state]}</span>
    </span>
  );
}

function Insights({ insights, nameOf, language }: { insights: GroupInsight[]; nameOf: (id: string) => string; language: Language }) {
  const copy = socialContent[language].workload.insights;
  if (insights.length === 0) return null;
  return (
    <ul className="mt-3 grid gap-2" aria-label={socialContent[language].workload.groupTitle}>
      {insights.map((insight, index) => {
        const text =
          insight.kind === "overload"
            ? copy.overload(insight.userIds.map(nameOf).join(", "), formatDayMonth(insight.weekStart, language))
            : insight.kind === "uneven"
              ? copy.uneven(formatDayMonth(insight.weekStart, language))
              : insight.kind === "hidden"
                ? copy.hidden(insight.count)
                : insight.kind === "no_capacity"
                  ? copy.no_capacity(insight.userIds.map(nameOf).join(", "))
                  : copy[insight.kind];
        return (
          <li
            key={`${insight.kind}-${index}`}
            className={cn(
              "rounded-sm border-2 px-3 py-2 text-sm font-semibold",
              insight.kind === "overload" ? "border-foreground bg-[color-mix(in_srgb,var(--overload)_22%,var(--surface))]" : "border-dashed border-foreground",
            )}
          >
            {text}
          </li>
        );
      })}
    </ul>
  );
}

function MemberCard({ member, index, language }: { member: MemberWorkloadEntry; index: number; language: Language }) {
  const content = socialContent[language].workload;
  return (
    <li className="grid content-start gap-2 rounded-sm border-2 border-foreground bg-surface p-3">
      <div className="flex items-center gap-3">
        <FriendAvatar name={member.name} index={index} me={member.isMe} />
        <span className="grid min-w-0">
          <span className="font-bold break-words">{member.isMe ? `${member.name} (${socialContent[language].you})` : member.name}</span>
          <span className="text-xs text-muted-foreground">{content.level[member.level].name}</span>
        </span>
      </div>
      {member.shared ? (
        <MemberMap workload={member} language={language} compact />
      ) : (
        <p className="text-sm font-bold text-muted-foreground">{member.unavailable ? content.unavailable : content.hidden}</p>
      )}
    </li>
  );
}

function MemberMap({ workload, language, compact }: { workload: MemberWorkload; language: Language; compact?: boolean }) {
  const content = socialContent[language].workload;
  const status = plannerContent[language].status;
  return (
    <div className="mt-2 grid gap-3">
      <p className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-bold">{content.today}</span>
        {workload.today?.status ? (
          <StatusChip status={workload.today.status} label={`${status[workload.today.status]} · ${workload.today.score}`} />
        ) : (
          <span className="status-chip">{content.noCapacity}</span>
        )}
      </p>
      <ul className="grid gap-1.5 text-sm">
        {workload.weeks.map((week) => (
          <li key={week.weekStart} className="flex flex-wrap items-center justify-between gap-2">
            <span>{content.weekOf(formatDayMonth(week.weekStart, language))}</span>
            <span className="flex flex-wrap items-center gap-2">
              {week.loadMinutes !== undefined && week.capacityMinutes !== undefined && week.capacityMinutes !== null && (
                <span className="text-xs text-muted-foreground">
                  {content.load(formatHours(week.loadMinutes, language), formatHours(week.capacityMinutes, language))}
                </span>
              )}
              {week.status ? (
                <StatusChip status={week.status} label={`${status[week.status]} · ${week.score}`} />
              ) : (
                <span className="status-chip">{content.noCapacity}</span>
              )}
            </span>
          </li>
        ))}
      </ul>
      {workload.overflowMinutes !== null && workload.overflowMinutes > 0 && (
        <p className="text-sm font-bold">{content.overflow(formatHours(workload.overflowMinutes, language))}</p>
      )}
      {workload.days && <DayGrid days={workload.days} language={language} compact={compact} />}
    </div>
  );
}

function DayGrid({ days, language, compact }: { days: SharedDay[]; language: Language; compact?: boolean }) {
  const content = socialContent[language].workload;
  const ux = socialUxContent[language].workload;
  const status = plannerContent[language].status;
  // Columns are Monday to Sunday; the first row starts on today's weekday.
  const lead = days.length ? isoWeekday(days[0].date) - 1 : 0;
  return (
    <div className="grid gap-1">
      {!compact && <p className="text-xs font-extrabold">{content.calendarTitle}</p>}
      <div className="grid grid-cols-7 gap-1 text-center text-[0.65rem] font-extrabold text-muted-foreground" aria-hidden>
        {ux.weekdays.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
      <ol className="grid grid-cols-7 gap-1" aria-label={content.calendarTitle}>
        {Array.from({ length: lead }, (_, index) => (
          <li key={`lead-${index}`} aria-hidden />
        ))}
        {days.map((day) => {
          const label = `${formatDate(day.date, language)}: ${
            day.status ? `${status[day.status]} (${day.score})` : day.isWorkDay ? formatHours(day.scheduledMinutes, language) : "–"
          }`;
          return (
            <li
              key={day.date}
              title={label}
              className={cn(
                "grid aspect-square place-items-center rounded-[0.3rem] border-[1.5px] border-foreground text-[0.6rem] font-extrabold tabular-nums",
                day.status ? statusFill[day.status] : day.isWorkDay ? "bg-surface" : "border-dashed border-foreground/40 bg-transparent",
              )}
            >
              <span aria-hidden>{Number(day.date.slice(8))}</span>
              <span className="sr-only">{label}</span>
            </li>
          );
        })}
      </ol>
      {!compact && <p className="text-xs text-muted-foreground">{ux.calendarHelp}</p>}
    </div>
  );
}
