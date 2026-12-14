"use client";

import type { ReactNode } from "react";
import PlanCoach from "@/features/assistant/components/PlanCoach";
import { useLanguage } from "@/lib/preferences";
import { plannerContent } from "../content";
import { isFinished } from "../domain/tasks";
import type { PlannerSnapshot } from "../server/queries";
import CareNotes from "./CareNotes";
import { DemoTape, UnplannedList, UpcomingList } from "./PlanSide";
import { PageHeading } from "./primitives";
import StreakCard from "./StreakCard";
import TodayPlan from "./TodayPlan";
import WeekStrip from "./WeekStrip";
import { GettingStarted, WorkloadScoreCard } from "./WorkloadScore";

/**
 * "Hari ini": today's installments carry the focus (left, heavier shadow);
 * advice and upcoming deadlines sit beside it on plain sheets; the weekly
 * load runs full width below because it reads left to right like a calendar.
 * `social` is the shared streak card, streamed in by the page beside the
 * personal streak.
 */
export default function TodayView({ snapshot, social }: { snapshot: PlannerSnapshot; social?: ReactNode }) {
  const language = useLanguage();
  const content = plannerContent[language];
  const hasActive = snapshot.deadlines.some((deadline) => !isFinished(deadline));

  return (
    <div className="app-page">
      {snapshot.account.isDemo && <DemoTape language={language} />}
      <PageHeading
        lead={content.today.greeting(snapshot.profile.displayName)}
        emphasis={content.today.emphasis}
      />
      <GettingStarted snapshot={snapshot} language={language} />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="grid gap-6">
          <TodayPlan snapshot={snapshot} language={language} />
          <WorkloadScoreCard snapshot={snapshot} language={language} />
        </div>
        <div className="grid gap-6">
          <StreakCard streak={snapshot.streak} language={language} />
          {social}
          <CareNotes snapshot={snapshot} language={language} />
          <PlanCoach language={language} hasActiveDeadlines={hasActive} />
          <UpcomingList deadlines={snapshot.deadlines} today={snapshot.today} language={language} />
        </div>
      </div>
      <UnplannedList
        items={snapshot.schedule.unallocated}
        deadlines={snapshot.deadlines}
        language={language}
      />
      <WeekStrip weeks={snapshot.schedule.weeks} language={language} />
    </div>
  );
}
