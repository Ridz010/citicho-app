import { getWorkloadStatus, type WorkloadStatus } from "@/lib/workload";
import {
  addDays,
  datesBetween,
  isoWeekday,
  startOfWeek,
  type IsoDate,
  type IsoWeekday,
} from "./dates";

/**
 * Jadwal Cicil: spreads each deadline's remaining work over the free days
 * before it is due. Pure and deterministic, so the same input always yields
 * the same plan (see docs/BUSINESS_LOGIC.md for the rules it implements).
 *
 * 1. Work is planned in 30-minute slots, the cell on every CitiCho schedule.
 * 2. A week's capacity is split evenly over its work days; leftover slots go
 *    to the earliest days.
 * 3. Deadlines are planned earliest-due first, ties broken by id.
 * 4. Each deadline is spread round-robin over the days from today until the
 *    day before it is due, so no single day carries the whole task.
 * 5. Whatever does not fit is reported, never silently dropped:
 *    scheduled + unallocated always equals the remaining estimate.
 */

export const slotMinutes = 30;

const maxHorizonDays = 371;
const minimumHorizonWeeks = 4;

export interface PlannerDeadline {
  id: string;
  title: string;
  dueDate: IsoDate;
  estimatedMinutes: number;
  completedMinutes: number;
}

export interface CapacitySettings {
  workDays: readonly IsoWeekday[];
  /** Default minutes per week; null until the user fills it in. */
  defaultWeeklyMinutes: number | null;
  /** Per-week overrides keyed by the Monday of that week. */
  weeklyOverrides: Readonly<Record<IsoDate, number>>;
}

export interface Allocation {
  deadlineId: string;
  minutes: number;
}

export interface ScheduleDay {
  date: IsoDate;
  isWorkDay: boolean;
  capacityMinutes: number;
  scheduledMinutes: number;
  allocations: Allocation[];
}

export type UnallocatedReason =
  | "overdue"
  | "capacity_missing"
  | "not_enough_time";

export interface Unallocated {
  deadlineId: string;
  minutes: number;
  reason: UnallocatedReason;
}

export interface WeekSummary {
  weekStart: IsoDate;
  capacityMinutes: number | null;
  scheduledMinutes: number;
  /** Scheduled work plus the work that could not fit and belongs to this week. */
  loadMinutes: number;
  status: WorkloadStatus | null;
}

export interface Schedule {
  today: IsoDate;
  days: ScheduleDay[];
  unallocated: Unallocated[];
  weeks: WeekSummary[];
}

export function remainingMinutes(deadline: PlannerDeadline): number {
  return Math.max(0, deadline.estimatedMinutes - deadline.completedMinutes);
}

export function weekCapacity(
  settings: CapacitySettings,
  weekStart: IsoDate,
): number | null {
  return settings.weeklyOverrides[weekStart] ?? settings.defaultWeeklyMinutes;
}

/** Minutes available on each day of the week that starts on `weekStart`. */
export function dailyCapacities(
  settings: CapacitySettings,
  weekStart: IsoDate,
): Map<IsoDate, number> {
  const capacity = weekCapacity(settings, weekStart) ?? 0;
  const workDates = datesBetween(weekStart, addDays(weekStart, 7)).filter(
    (date) => settings.workDays.includes(isoWeekday(date)),
  );
  const result = new Map<IsoDate, number>();
  const totalSlots = Math.floor(capacity / slotMinutes);
  const baseSlots = workDates.length
    ? Math.floor(totalSlots / workDates.length)
    : 0;
  let extraSlots = workDates.length ? totalSlots % workDates.length : 0;

  for (const date of workDates) {
    const slots = baseSlots + (extraSlots > 0 ? 1 : 0);
    if (extraSlots > 0) extraSlots -= 1;
    result.set(date, slots * slotMinutes);
  }
  return result;
}

function compareDeadlines(a: PlannerDeadline, b: PlannerDeadline) {
  if (a.dueDate !== b.dueDate) return a.dueDate < b.dueDate ? -1 : 1;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

function horizonEnd(today: IsoDate, deadlines: PlannerDeadline[]): IsoDate {
  const minimumEnd = addDays(startOfWeek(today), minimumHorizonWeeks * 7);
  const latestDue = deadlines.reduce(
    (latest, deadline) =>
      deadline.dueDate > latest ? deadline.dueDate : latest,
    minimumEnd,
  );
  const cappedEnd = addDays(today, maxHorizonDays);
  const end = latestDue < cappedEnd ? latestDue : cappedEnd;
  // Always end on a full week so every week summary covers seven days.
  return addDays(startOfWeek(addDays(end, -1)), 7);
}

export function buildSchedule(input: {
  today: IsoDate;
  deadlines: PlannerDeadline[];
  settings: CapacitySettings;
}): Schedule {
  const { today, settings } = input;
  const active = input.deadlines
    .filter((deadline) => remainingMinutes(deadline) > 0)
    .sort(compareDeadlines);

  const firstWeek = startOfWeek(today);
  const end = horizonEnd(today, active);
  const weekStarts = datesBetween(firstWeek, end).filter(
    (_, index) => index % 7 === 0,
  );

  const capacityByDate = new Map<IsoDate, number>();
  for (const weekStart of weekStarts) {
    for (const [date, minutes] of dailyCapacities(settings, weekStart)) {
      capacityByDate.set(date, minutes);
    }
  }

  const days: ScheduleDay[] = datesBetween(today, end).map((date) => ({
    date,
    isWorkDay: settings.workDays.includes(isoWeekday(date)),
    capacityMinutes: capacityByDate.get(date) ?? 0,
    scheduledMinutes: 0,
    allocations: [],
  }));
  const dayIndex = new Map(days.map((day, index) => [day.date, index]));
  const unallocated: Unallocated[] = [];

  for (const deadline of active) {
    let remaining = Math.ceil(remainingMinutes(deadline) / slotMinutes) * slotMinutes;

    if (deadline.dueDate <= today) {
      unallocated.push({ deadlineId: deadline.id, minutes: remaining, reason: "overdue" });
      continue;
    }

    const window = days.filter((day) => day.date < deadline.dueDate);
    const planned = new Map<number, number>();
    let placedInRound = true;

    while (remaining > 0 && placedInRound) {
      placedInRound = false;
      for (const day of window) {
        if (remaining === 0) break;
        if (day.capacityMinutes - day.scheduledMinutes < slotMinutes) continue;
        const index = dayIndex.get(day.date)!;
        day.scheduledMinutes += slotMinutes;
        planned.set(index, (planned.get(index) ?? 0) + slotMinutes);
        remaining -= slotMinutes;
        placedInRound = true;
      }
    }

    for (const [index, minutes] of planned) {
      days[index].allocations.push({ deadlineId: deadline.id, minutes });
    }

    if (remaining > 0) {
      const capacityMissing = window.some(
        (day) =>
          day.isWorkDay && weekCapacity(settings, startOfWeek(day.date)) === null,
      );
      unallocated.push({
        deadlineId: deadline.id,
        minutes: remaining,
        reason: capacityMissing ? "capacity_missing" : "not_enough_time",
      });
    }
  }

  const deadlineById = new Map(active.map((deadline) => [deadline.id, deadline]));
  const weeks: WeekSummary[] = weekStarts.map((weekStart) => {
    const weekEnd = addDays(weekStart, 7);
    const scheduledMinutes = days
      .filter((day) => day.date >= weekStart && day.date < weekEnd)
      .reduce((sum, day) => sum + day.scheduledMinutes, 0);
    const leftoverMinutes = unallocated
      .filter((item) => {
        const owner = deadlineById.get(item.deadlineId)!;
        return attributionWeek(item, owner, firstWeek) === weekStart;
      })
      .reduce((sum, item) => sum + item.minutes, 0);
    const capacityMinutes = weekCapacity(settings, weekStart);
    const loadMinutes = scheduledMinutes + leftoverMinutes;

    return {
      weekStart,
      capacityMinutes,
      scheduledMinutes,
      loadMinutes,
      status:
        capacityMinutes && capacityMinutes > 0
          ? getWorkloadStatus(loadMinutes, capacityMinutes)
          : null,
    };
  });

  return { today, days, unallocated, weeks };
}

/**
 * Work that could not be planned still counts toward a week, so a week that
 * cannot hold its work shows up as Overload: overdue work lands in the
 * current week, everything else in the week of its last workable day.
 */
function attributionWeek(
  item: Unallocated,
  deadline: PlannerDeadline,
  currentWeek: IsoDate,
): IsoDate {
  if (item.reason === "overdue") return currentWeek;
  const lastWorkableWeek = startOfWeek(addDays(deadline.dueDate, -1));
  return lastWorkableWeek < currentWeek ? currentWeek : lastWorkableWeek;
}
