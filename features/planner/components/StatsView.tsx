"use client";

import { useState } from "react";
import { useLanguage, type Language } from "@/lib/preferences";
import { cn } from "@/lib/utils";
import { formatDayMonth, formatHours } from "../content";
import { addDays, todayIn, toDisplayDate, type IsoDate } from "../domain/dates";
import { recentWeekStarts, weekStats } from "../domain/stats";
import { difficultyWeight, type Difficulty } from "../domain/tasks";
import { personalWeights } from "../domain/wellbeing";
import type { PlannerSnapshot } from "../server/queries";
import { statsContent } from "../stats-content";
import { taskContent } from "../task-content";
import { DemoTape } from "./PlanSide";
import { EmptyNote, PageHeading } from "./primitives";
import StreakCard from "./StreakCard";

const weeksShown = 6;
const levels: Difficulty[] = [1, 2, 3, 4, 5];

const locale = (language: Language) => (language === "en" ? "en-US" : "id-ID");

function weekdayName(date: IsoDate, language: Language, style: "short" | "long") {
  return new Intl.DateTimeFormat(locale(language), { weekday: style, timeZone: "UTC" }).format(toDisplayDate(date));
}

/**
 * Weekly statistics: one headline row, one bar chart of hours per day (a
 * single series, so no legend; each bar is labelled and the same numbers
 * sit in a table for screen readers), then what the habits taught the plan.
 */
export default function StatsView({ snapshot }: { snapshot: PlannerSnapshot }) {
  const language = useLanguage();
  const content = statsContent[language];
  const weeks = recentWeekStarts(snapshot.today, weeksShown);
  const [weekStart, setWeekStart] = useState(weeks[0]);

  const timeZoneDate = (timestamp: string) => todayIn(snapshot.profile.timeZone, new Date(timestamp));
  const stats = weekStats(weekStart, snapshot.progress, snapshot.deadlines, timeZoneDate);
  const previous = weekStats(addDays(weekStart, -7), snapshot.progress, snapshot.deadlines, timeZoneDate);
  const delta = stats.totalMinutes - previous.totalMinutes;
  const peak = Math.max(...stats.minutesByDay.map((day) => day.minutes), 60);

  const weekLabel = (start: IsoDate, index: number) =>
    index === 0 ? content.thisWeek : index === 1 ? content.lastWeek : content.weekOf(formatDayMonth(start, language));

  return (
    <div className="app-page">
      {snapshot.account.isDemo && <DemoTape language={language} />}
      <PageHeading lead={content.title} emphasis={content.emphasis} intro={content.intro} />

      <div role="group" aria-label={content.weekPicker} className="flex flex-wrap gap-1.5">
        {weeks.map((start, index) => (
          <button
            key={start}
            type="button"
            aria-pressed={weekStart === start}
            onClick={() => setWeekStart(start)}
            className={cn(
              "min-h-11 rounded-sm border-2 px-4 text-sm font-bold",
              weekStart === start
                ? "border-foreground bg-foreground text-background"
                : "border-transparent hover:border-foreground",
            )}
          >
            {weekLabel(start, index)}
          </button>
        ))}
      </div>

      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Figure
          label={content.figures.worked}
          value={formatHours(stats.totalMinutes, language)}
          detail={content.figures.workedDelta(
            delta > 0 ? "more" : delta < 0 ? "less" : "same",
            formatHours(Math.abs(delta), language),
          )}
          focus
        />
        <Figure
          label={content.figures.sessions}
          value={String(stats.sessions)}
          detail={content.figures.sessionsDetail(stats.focusSessions)}
        />
        <Figure
          label={content.figures.finished}
          value={String(stats.tasksFinished)}
          detail={content.figures.finishedDetail(stats.tasksFinishedOnTime)}
        />
        <Figure
          label={content.figures.effort}
          value={stats.averageEffort === null ? "-" : stats.averageEffort.toLocaleString(locale(language))}
          detail={stats.averageEffort === null ? content.figures.noEffort : content.figures.effortDetail}
        />
      </dl>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <section className="paper-plain" aria-labelledby="week-chart-title">
        <h2 id="week-chart-title" className="sheet-title">
          {content.chartTitle(formatDayMonth(weekStart, language))}
        </h2>
        {stats.totalMinutes === 0 ? (
          <div className="mt-4">
            <EmptyNote title={content.empty.title} body={content.empty.body} />
          </div>
        ) : (
          <>
            <div className="week-bars mt-5" aria-hidden>
              {stats.minutesByDay.map((day) => (
                <div key={day.date} title={`${weekdayName(day.date, language, "long")}: ${formatHours(day.minutes, language)}`}>
                  <div
                    className="week-bar"
                    data-today={day.date === snapshot.today ? "" : undefined}
                    style={{ height: `${(day.minutes / peak) * 100}%` }}
                  />
                  <div className="grid text-center text-xs leading-tight">
                    <span className="font-bold tabular-nums">{day.minutes ? formatHours(day.minutes, language) : "0"}</span>
                    <span className="text-muted-foreground">{weekdayName(day.date, language, "short")}</span>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              {weeks[0] === weekStart ? content.chartCaption : null}
              {stats.minutesSavedOnFinished > 0 && ` ${content.saved(formatHours(stats.minutesSavedOnFinished, language))}`}
            </p>
            <table className="sr-only">
              <caption>{content.tableCaption}</caption>
              <thead>
                <tr>
                  <th scope="col">{content.day}</th>
                  <th scope="col">{content.worked}</th>
                </tr>
              </thead>
              <tbody>
                {stats.minutesByDay.map((day) => (
                  <tr key={day.date}>
                    <th scope="row">{weekdayName(day.date, language, "long")}</th>
                    <td>{formatHours(day.minutes, language)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </section>
      <StreakCard streak={snapshot.streak} language={language} />
      </div>

      <Habits snapshot={snapshot} language={language} />
    </div>
  );
}

function Figure({ label, value, detail, focus }: { label: string; value: string; detail: string; focus?: boolean }) {
  return (
    <div className={focus ? "paper-sheet" : "paper-plain"} data-focus={focus ? "" : undefined}>
      <dt className="text-sm font-bold">{label}</dt>
      <dd className="stat-figure mt-2">{value}</dd>
      <dd className="mt-1 text-sm text-muted-foreground">{detail}</dd>
    </div>
  );
}

function Habits({ snapshot, language }: { snapshot: PlannerSnapshot; language: Language }) {
  const content = statsContent[language].habits;
  const tasks = taskContent[language];
  const { habits } = snapshot;
  const weights = personalWeights(habits);
  // A Monday in the past is enough to name weekdays 1 to 7.
  const dayName = (weekday: number) => weekdayName(addDays("2026-01-05", weekday - 1), language, "long");
  const number = (value: number) => value.toLocaleString(locale(language), { maximumFractionDigits: 2 });

  return (
    <section className="paper-plain" aria-labelledby="habits-title">
      <h2 id="habits-title" className="sheet-title">
        {content.title}
      </h2>
      <p className="sheet-intro">{content.intro}</p>
      <p className="mt-3 text-sm">
        {habits.busiestWeekdays.length
          ? content.busiest(habits.busiestWeekdays.slice(0, 2).map(dayName).join(", "))
          : content.noBusiest}
      </p>
      {habits.ratedSessions === 0 ? (
        <p className="mt-4 rounded-sm border-2 border-dashed border-input p-4 text-sm text-muted-foreground">
          {content.none}
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[22rem] text-left text-sm">
            <thead>
              <tr className="border-b-2 border-foreground">
                <th scope="col" className="py-2 pr-3">{content.level}</th>
                <th scope="col" className="py-2 pr-3">{content.felt}</th>
                <th scope="col" className="py-2">{content.weight}</th>
              </tr>
            </thead>
            <tbody>
              {levels.map((level) => {
                const felt = habits.feltByDifficulty[level];
                const changed = weights[level] !== difficultyWeight[level];
                return (
                  <tr key={level} className="border-b-2 border-dashed border-input last:border-0">
                    <th scope="row" className="py-2 pr-3 font-semibold">
                      {level} · {tasks.difficulty.levels[level]}
                    </th>
                    <td className="py-2 pr-3 tabular-nums">
                      {felt === undefined ? <span className="text-muted-foreground">{content.notEnough}</span> : number(felt)}
                    </td>
                    <td className={cn("py-2 tabular-nums", changed && "font-extrabold")}>
                      ×{number(weights[level])}
                      {changed && <span className="font-normal text-muted-foreground"> (×{number(difficultyWeight[level])})</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
