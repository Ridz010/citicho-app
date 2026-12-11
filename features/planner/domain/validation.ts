import { z } from "zod";
import { addDays, isIsoDate, isoWeekdays, type IsoWeekday } from "./dates";
import { slotMinutes } from "./schedule";
import { defaultDifficulty, isDifficulty, type Difficulty } from "./tasks";

/**
 * Input rules shared by forms and Server Actions. Error messages are codes;
 * the UI turns them into words in the visitor's language.
 */

export const deadlineLimits = {
  titleMaxLength: 120,
  minHours: 0.5,
  maxHours: 100,
  maxDaysAhead: 365,
  descriptionMaxLength: 1000,
} as const;

export const capacityLimits = {
  minHours: 0.5,
  maxHours: 112,
} as const;

export const displayNameMaxLength = 60;

/** Hours typed by a person, rounded to the nearest 30-minute slot. */
export function hoursToMinutes(hours: number): number {
  return Math.round((hours * 60) / slotMinutes) * slotMinutes;
}

const hoursField = (min: number, max: number) =>
  z.coerce
    .number({ error: "invalid_number" })
    .refine(Number.isFinite, { error: "invalid_number" })
    .min(min, { error: "too_small" })
    .max(max, { error: "too_large" });

const isoDateField = z
  .string()
  .trim()
  .refine(isIsoDate, { error: "invalid_date" });

export const deadlineInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { error: "required" })
    .max(deadlineLimits.titleMaxLength, { error: "too_long" }),
  dueDate: isoDateField,
  estimatedHours: hoursField(deadlineLimits.minHours, deadlineLimits.maxHours),
  difficulty: z.coerce
    .number({ error: "invalid_number" })
    .int({ error: "invalid_number" })
    .refine(isDifficulty, { error: "invalid_number" })
    .default(defaultDifficulty)
    .transform((value) => value as Difficulty),
  description: z
    .string()
    .trim()
    .max(deadlineLimits.descriptionMaxLength, { error: "too_long" })
    .default(""),
});

export const taskStatusInputSchema = z.object({
  deadlineId: z.uuid(),
  status: z.enum(["todo", "doing", "done"]),
});

export type DeadlineInput = z.infer<typeof deadlineInputSchema>;

/**
 * A new or moved deadline must fall between today and a year from now.
 * An existing deadline may keep its past date (e.g. to fix a typo in the title).
 */
export function dueDateProblem(
  dueDate: string,
  today: string,
  unchangedFrom?: string,
): "in_past" | "too_far" | null {
  if (unchangedFrom !== undefined && dueDate === unchangedFrom) return null;
  if (dueDate < today) return "in_past";
  if (dueDate > addDays(today, deadlineLimits.maxDaysAhead)) return "too_far";
  return null;
}

export const capacityInputSchema = z.object({
  weeklyHours: hoursField(capacityLimits.minHours, capacityLimits.maxHours),
});

export const weekCapacityInputSchema = capacityInputSchema.extend({
  weekStart: isoDateField,
});

const weekdaySchema = z.coerce
  .number()
  .int()
  .refine((value): value is IsoWeekday =>
    isoWeekdays.includes(value as IsoWeekday),
  );

export const profileInputSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, { error: "required" })
    .max(displayNameMaxLength, { error: "too_long" }),
  weeklyHours: hoursField(capacityLimits.minHours, capacityLimits.maxHours),
  workDays: z
    .array(weekdaySchema)
    .min(1, { error: "required" })
    .transform((days) =>
      [...new Set(days)].sort((a, b) => a - b) as IsoWeekday[],
    ),
});

export type ProfileInput = z.infer<typeof profileInputSchema>;

export const progressInputSchema = z.object({
  deadlineId: z.uuid(),
  minutes: z.coerce
    .number()
    .int()
    .min(slotMinutes)
    .max(deadlineLimits.maxHours * 60)
    .refine((value) => value % slotMinutes === 0),
});

/** Several tasks saved at once from the assistant's review list. */
export const bulkLimits = { maxTasks: 10 } as const;

export const bulkDeadlinesInputSchema = z.object({
  tasks: z.array(deadlineInputSchema).min(1, { error: "required" }).max(bulkLimits.maxTasks, { error: "too_long" }),
});

const stepField = (limits: { min: number; max: number; step: number }) =>
  z.coerce
    .number({ error: "invalid_number" })
    .int({ error: "invalid_number" })
    .min(limits.min, { error: "too_small" })
    .max(limits.max, { error: "too_large" })
    .refine((value) => value % limits.step === 0, { error: "invalid_number" });

export const focusSettingsInputSchema = z.object({
  focusMinutes: stepField({ min: 15, max: 90, step: 15 }),
  breakMinutes: stepField({ min: 5, max: 30, step: 5 }),
});

/** A finished focus session: the minutes worked and how heavy it felt. */
export const focusSessionInputSchema = z.object({
  deadlineId: z.uuid(),
  minutes: z
    .number()
    .int()
    .min(slotMinutes)
    .max(deadlineLimits.maxHours * 60)
    .refine((value) => value % slotMinutes === 0),
  effortRating: z.number().int().min(1).max(5).nullable(),
});

export const stepToggleInputSchema = z.object({
  stepId: z.uuid(),
  done: z.boolean(),
});
