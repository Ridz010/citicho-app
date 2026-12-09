import { getWorkloadStatus, type WorkloadStatus } from "@/lib/workload";

export type WeekdayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat";

interface PlannerDay {
  key: WeekdayKey;
  freeSlots: number;
}

export interface DayInstallment {
  key: WeekdayKey;
  freeSlots: number;
  slotIds: number[];
  hours: number;
  status: WorkloadStatus | null;
  isBlocked: boolean;
  isAfterDeadline: boolean;
  isDeadline: boolean;
}

export const slotMinutes = 30;
export const taskSlotCount = 12;
export const taskHours = (taskSlotCount * slotMinutes) / 60;

export const plannerWeek: PlannerDay[] = [
  { key: "mon", freeSlots: 6 },
  { key: "tue", freeSlots: 6 },
  { key: "wed", freeSlots: 6 },
  { key: "thu", freeSlots: 0 },
  { key: "fri", freeSlots: 6 },
  { key: "sat", freeSlots: 6 },
];

export const earliestDeadlineIndex = 1;
export const latestDeadlineIndex = plannerWeek.length - 1;
export const defaultDeadlineIndex = 4;

export const taskSlotIds = Array.from(
  { length: taskSlotCount },
  (_, index) => index,
);

function slotsToHours(slots: number) {
  return (slots * slotMinutes) / 60;
}

export function planInstallments(deadlineIndex: number): DayInstallment[] {
  const workingDays = plannerWeek
    .slice(0, deadlineIndex)
    .filter((day) => day.freeSlots > 0);
  const slotsPerDay = taskSlotCount / workingDays.length;

  return plannerWeek.map((day, dayIndex) => {
    const workingPosition = workingDays.indexOf(day);
    const slotIds =
      workingPosition < 0
        ? []
        : taskSlotIds.slice(
            workingPosition * slotsPerDay,
            (workingPosition + 1) * slotsPerDay,
          );
    return {
      key: day.key,
      freeSlots: day.freeSlots,
      slotIds,
      hours: slotsToHours(slotIds.length),
      status:
        slotIds.length > 0
          ? getWorkloadStatus(slotIds.length, day.freeSlots)
          : null,
      isBlocked: day.freeSlots === 0,
      isAfterDeadline: dayIndex > deadlineIndex,
      isDeadline: dayIndex === deadlineIndex,
    };
  });
}

export function summarizePlan(plan: DayInstallment[]) {
  const workingDays = plan.filter((day) => day.slotIds.length > 0);
  const worstStatus: WorkloadStatus = workingDays.some(
    (day) => day.status === "overload",
  )
    ? "overload"
    : workingDays.some((day) => day.status === "busy")
      ? "busy"
      : "comfortable";
  return {
    dayKeys: workingDays.map((day) => day.key),
    hoursPerDay: workingDays[0]?.hours ?? 0,
    freeHoursPerDay: slotsToHours(workingDays[0]?.freeSlots ?? 0),
    status: worstStatus,
  };
}
