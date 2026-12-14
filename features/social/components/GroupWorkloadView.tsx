"use client";

import Link from "next/link";
import { StatusChip } from "@/features/planner/components/primitives";
import { formatDate, formatDayMonth, formatHours, plannerContent } from "@/features/planner/content";
import { useLanguage, type Language } from "@/lib/preferences";
import type { WorkloadStatus } from "@/lib/workload";
import { cn } from "@/lib/utils";
import { socialContent } from "../content";
import type { GroupInsight, MemberWorkload, SharedDay } from "../domain/workload-map";
import type { GroupWorkload, MemberWorkloadEntry } from "../server/workload";
import { FriendAvatar } from "./illustrations";
import { linkClass } from "./shared";

const statusFill: Record<WorkloadStatus, string> = {
  comfortable: "bg-comfortable",
  busy: "bg-busy",
  overload: "bg-overload",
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
          <div className="mt-4 grid gap-3">
            {workload.distribution.map((week) => (
              <div key={week.weekStart} className="rounded-sm border-2 border-foreground bg-surface p-3">
                <p className="flex flex-wrap items-baseline justify-between gap-2 text-sm font-extrabold">
                  {content.weekOf(formatDayMonth(week.weekStart, language))}
                  <span className="text-xs font-bold text-muted-foreground">
                    {week.median === null ? content.noMedian : content.median(week.median)}
                  </span>
                </p>
                <dl className="mt-2 grid gap-1.5 text-sm sm:grid-cols-2">
                  {(["overload", "busy", "comfortable", "noCapacity", "hidden"] as const).map((bucket) =>
                    week[bucket].length === 0 ? null : (
                      <div key={bucket} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2">
                        <dt>
                          {bucket === "noCapacity" || bucket === "hidden" ? (
                            <span className="status-chip">{content.buckets[bucket]}</span>
                          ) : (
                            <StatusChip status={bucket} label={`${content.buckets[bucket]} · ${week[bucket].length}`} />
                          )}
                        </dt>
                        <dd className="pt-0.5 font-semibold">{week[bucket].map(nameOf).join(", ")}</dd>
                      </div>
                    ),
                  )}
                </dl>
              </div>
            ))}
          </div>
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
    <li className="grid gap-2 rounded-sm border-2 border-foreground bg-surface p-3">
      <div className="flex items-center gap-3">
        <FriendAvatar name={member.name} index={index} me={member.isMe} />
        <span className="grid min-w-0">
          <span className="truncate font-bold">{member.isMe ? socialContent[language].you : member.name}</span>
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
  const status = plannerContent[language].status;
  return (
    <div>
      {!compact && <p className="mb-1 text-xs font-extrabold">{content.calendarTitle}</p>}
      <ol className="grid grid-cols-7 gap-1" aria-label={content.calendarTitle}>
        {days.map((day) => {
          const label = `${formatDate(day.date, language)}: ${
            day.status ? `${status[day.status]} (${day.score})` : day.isWorkDay ? formatHours(day.scheduledMinutes, language) : "–"
          }`;
          return (
            <li
              key={day.date}
              title={label}
              className={cn(
                "aspect-square rounded-[0.3rem] border-[1.5px] border-foreground",
                day.status ? statusFill[day.status] : day.isWorkDay ? "bg-surface" : "border-dashed border-foreground/40 bg-transparent",
              )}
            >
              <span className="sr-only">{label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
