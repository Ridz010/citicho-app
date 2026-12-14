import type { IsoDate, IsoWeekday } from "./dates";
import { buildSchedule, type PlannerDeadline, type Schedule } from "./schedule";
import { personalWeights, summarizeHabits, wellbeingAlerts, type Habits, type ProgressEntry, type WellbeingAlert } from "./wellbeing";

/**
 * The Workload Engine: the one place that turns a person's tasks, free time
 * and progress history into their schedule, Skor Beban and care notes.
 * "Hari ini", Jadwal Cicil, Statistik and the group workload map all read its
 * result, so the score, the difficulty weights, the 70% comfortable line, the
 * 30-minute installments and the overflow rules exist exactly once
 * (in schedule.ts, tasks.ts and wellbeing.ts). Pure: no I/O.
 */
export interface WorkloadEngineInput {
  today: IsoDate;
  workDays: IsoWeekday[];
  weeklyCapacityMinutes: number | null;
  weeklyOverrides: Record<IsoDate, number>;
  deadlines: PlannerDeadline[];
  /** Progress history (56 days), for the learned difficulty weights. */
  progress: ProgressEntry[];
}

export interface WorkloadEngineResult {
  habits: Habits;
  schedule: Schedule;
  alerts: WellbeingAlert[];
}

export function runWorkloadEngine(input: WorkloadEngineInput): WorkloadEngineResult {
  // The schedule weighs difficulty by how heavy past sessions really felt.
  const habits = summarizeHabits(input.progress, input.today);
  const schedule = buildSchedule({
    today: input.today,
    deadlines: input.deadlines,
    settings: {
      workDays: input.workDays,
      defaultWeeklyMinutes: input.weeklyCapacityMinutes,
      weeklyOverrides: input.weeklyOverrides,
      difficultyWeights: personalWeights(habits),
    },
  });
  const alerts = wellbeingAlerts({
    today: input.today,
    days: schedule.days,
    weeks: schedule.weeks,
    workDays: input.workDays,
    unplannedMinutes: schedule.unallocated.reduce((sum, item) => sum + item.minutes, 0),
    habits,
  });
  return { habits, schedule, alerts };
}
