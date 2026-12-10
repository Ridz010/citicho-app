/**
 * Calendar dates as `YYYY-MM-DD` strings. All arithmetic runs in UTC so a
 * date never shifts because of the server's or browser's time zone.
 */
export type IsoDate = string;

/** ISO weekday: 1 = Monday ... 7 = Sunday. */
export type IsoWeekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export const isoWeekdays: readonly IsoWeekday[] = [1, 2, 3, 4, 5, 6, 7];

/** Matches the `profiles.time_zone` default in the database. */
export const defaultTimeZone = "Asia/Jakarta";

const dayInMs = 86_400_000;
const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;

function toUtcMs(date: IsoDate): number {
  const [year, month, day] = date.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
}

function fromUtcMs(ms: number): IsoDate {
  return new Date(ms).toISOString().slice(0, 10);
}

export function isIsoDate(value: string): boolean {
  if (!isoDatePattern.test(value)) return false;
  return fromUtcMs(toUtcMs(value)) === value;
}

export function addDays(date: IsoDate, days: number): IsoDate {
  return fromUtcMs(toUtcMs(date) + days * dayInMs);
}

/** Whole days from `from` to `to` (negative when `to` is earlier). */
export function daysBetween(from: IsoDate, to: IsoDate): number {
  return Math.round((toUtcMs(to) - toUtcMs(from)) / dayInMs);
}

export function isoWeekday(date: IsoDate): IsoWeekday {
  const sundayBased = new Date(toUtcMs(date)).getUTCDay();
  return (sundayBased === 0 ? 7 : sundayBased) as IsoWeekday;
}

/** Monday of the week that contains `date`. */
export function startOfWeek(date: IsoDate): IsoDate {
  return addDays(date, 1 - isoWeekday(date));
}

/** Dates from `start` up to, but not including, `endExclusive`. */
export function datesBetween(start: IsoDate, endExclusive: IsoDate): IsoDate[] {
  const count = Math.max(0, daysBetween(start, endExclusive));
  return Array.from({ length: count }, (_, index) => addDays(start, index));
}

/** Today's calendar date in a time zone, e.g. "Asia/Jakarta". */
export function todayIn(timeZone: string, now: Date = new Date()): IsoDate {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(now);
  } catch {
    return now.toISOString().slice(0, 10);
  }
}

/** Builds a `Date` at UTC noon, safe to pass to `Intl.DateTimeFormat`. */
export function toDisplayDate(date: IsoDate): Date {
  return new Date(toUtcMs(date) + dayInMs / 2);
}
