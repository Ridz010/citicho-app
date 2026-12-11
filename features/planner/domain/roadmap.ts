import type { IsoDate } from "./dates";
import { slotMinutes } from "./schedule";

/**
 * A roadmap breaks one task into ordered steps. The assistant proposes the
 * steps; the dates come from the schedule, never from the model, so a step's
 * date is always a day on which that task actually has time planned.
 */

export const roadmapLimits = {
  minSteps: 2,
  maxSteps: 8,
  stepTitleMaxLength: 160,
} as const;

export interface RoadmapStep {
  id: string;
  title: string;
  estimatedMinutes: number;
  done: boolean;
}

export interface DatedStep extends RoadmapStep {
  /** The day this step should be finished; null when the plan has no room for it yet. */
  targetDate: IsoDate | null;
}

/**
 * Scales proposed step sizes so they add up to the task's estimate, in
 * 30-minute slots, at least one slot each. Rounding error goes to the
 * largest step so the total is exact.
 */
export function fitStepMinutes(proposed: number[], totalMinutes: number): number[] {
  if (proposed.length === 0) return [];
  const totalSlots = Math.max(proposed.length, Math.round(totalMinutes / slotMinutes));
  const weights = proposed.map((value) => (Number.isFinite(value) && value > 0 ? value : 1));
  const weightSum = weights.reduce((sum, value) => sum + value, 0);
  const slots = weights.map((weight) => Math.max(1, Math.round((weight / weightSum) * totalSlots)));

  let difference = totalSlots - slots.reduce((sum, value) => sum + value, 0);
  while (difference !== 0) {
    const order = slots
      .map((value, index) => ({ value, index }))
      .sort((a, b) => b.value - a.value);
    const target = difference > 0 ? order[0] : order.find((entry) => entry.value > 1);
    if (!target) break;
    slots[target.index] += difference > 0 ? 1 : -1;
    difference += difference > 0 ? -1 : 1;
  }
  return slots.map((count) => count * slotMinutes);
}

/**
 * Lays the open steps over the task's planned installments in order: a step
 * is due on the day its last minute is planned. Done steps keep no date.
 */
export function dateSteps(
  steps: RoadmapStep[],
  plannedDays: { date: IsoDate; minutes: number }[],
): DatedStep[] {
  const days = [...plannedDays].sort((a, b) => (a.date < b.date ? -1 : 1));
  let dayIndex = 0;
  let usedOnDay = 0;

  return steps.map((step) => {
    if (step.done) return { ...step, targetDate: null };
    let needed = step.estimatedMinutes;
    let targetDate: IsoDate | null = null;
    while (needed > 0 && dayIndex < days.length) {
      const free = days[dayIndex].minutes - usedOnDay;
      const take = Math.min(free, needed);
      needed -= take;
      usedOnDay += take;
      targetDate = days[dayIndex].date;
      if (usedOnDay >= days[dayIndex].minutes) {
        dayIndex += 1;
        usedOnDay = 0;
      }
    }
    return { ...step, targetDate: needed > 0 ? null : targetDate };
  });
}

/** The first open step: what to do next when the task comes up today. */
export function nextStep<Step extends RoadmapStep>(steps: Step[]): Step | null {
  return steps.find((step) => !step.done) ?? null;
}
