import { todayIn, type IsoDate } from "@/features/planner/domain/dates";

/** The calendar date and minute after midnight of an instant, in a time zone. */
export function localClock(timeZone: string, instant: Date): { date: IsoDate; minute: number } {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(instant);
    const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 0);
    const minute = Number(parts.find((part) => part.type === "minute")?.value ?? 0);
    return { date: todayIn(timeZone, instant), minute: hour * 60 + minute };
  } catch {
    return { date: instant.toISOString().slice(0, 10), minute: instant.getUTCHours() * 60 + instant.getUTCMinutes() };
  }
}

/** The instant of a local date and minute in a time zone, as an ISO timestamp. */
export function zonedTimestamp(date: IsoDate, minute: number, timeZone: string): string {
  const [year, month, day] = date.split("-").map(Number);
  const wanted = Date.UTC(year, month - 1, day, 0, minute);
  // Read the zone's offset at that moment, then correct once (enough outside DST jumps).
  const seen = localClock(timeZone, new Date(wanted));
  const [seenYear, seenMonth, seenDay] = seen.date.split("-").map(Number);
  const offset = Date.UTC(seenYear, seenMonth - 1, seenDay, 0, seen.minute) - wanted;
  return new Date(wanted - offset).toISOString();
}

/** "09.20" in Indonesian, "9:20 AM" in English. */
export function formatMinute(minute: number, language: "id" | "en"): string {
  const hour = Math.floor(minute / 60);
  const rest = String(minute % 60).padStart(2, "0");
  if (language === "id") return `${String(hour).padStart(2, "0")}.${rest}`;
  const suffix = hour < 12 ? "AM" : "PM";
  return `${hour % 12 === 0 ? 12 : hour % 12}:${rest} ${suffix}`;
}
