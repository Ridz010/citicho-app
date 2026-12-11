import { addDays, isoWeekday, startOfWeek, type IsoDate } from "@/features/planner/domain/dates";
import type { Difficulty } from "@/features/planner/domain/tasks";
import type { Language } from "@/lib/preferences";
import { normalizeDeadlineDraft } from "./domain";
import { draftLimits, type TaskDraft } from "./drafts";

/**
 * Reading a task list without the AI model: used when the assistant's quota
 * runs out or the model cannot be reached, and when the person asks for it.
 * Rules, not guesses: a date is filled in only when the text names one, the
 * hours only when it says "6 jam" or "90 menit", and the difficulty comes
 * from a small keyword table whose matching word is shown as the reason.
 * Every row still goes through the same review and validation as AI rows.
 */

// ---------------------------------------------------------------------------
// Dates
// ---------------------------------------------------------------------------

const months: Record<string, number> = {
  januari: 1, jan: 1, january: 1,
  februari: 2, feb: 2, february: 2, pebruari: 2,
  maret: 3, mar: 3, march: 3,
  april: 4, apr: 4,
  mei: 5, may: 5,
  juni: 6, jun: 6, june: 6,
  juli: 7, jul: 7, july: 7,
  agustus: 8, agu: 8, agt: 8, aug: 8, august: 8,
  september: 9, sep: 9, sept: 9,
  oktober: 10, okt: 10, oct: 10, october: 10,
  november: 11, nov: 11, nop: 11,
  desember: 12, des: 12, dec: 12, december: 12,
};

const weekdays: Record<string, number> = {
  senin: 1, monday: 1,
  selasa: 2, tuesday: 2,
  rabu: 3, wednesday: 3,
  kamis: 4, thursday: 4,
  jumat: 5, "jum'at": 5, friday: 5,
  sabtu: 6, saturday: 6,
  minggu: 7, ahad: 7, sunday: 7,
};

const alternatives = (words: string[]) => [...words].sort((a, b) => b.length - a.length).join("|");
const monthNames = alternatives(Object.keys(months));
const weekdayNames = alternatives(Object.keys(weekdays));

const isoPattern = /\b(\d{4})-(\d{2})-(\d{2})\b/;
// Day first, as written in Indonesia. "20/12" needs no year; "20-12" and
// "20.12" do, so chapter ranges like "bab 4-5" are not read as dates.
const slashPattern = /\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/;
const dashPattern = /\b(\d{1,2})[.-](\d{1,2})[.-](\d{4})\b/;
const dayMonthPattern = new RegExp(`\\b(\\d{1,2})\\s+(${monthNames})\\.?(?:\\s+(\\d{4}))?\\b`, "i");
const monthDayPattern = new RegExp(`\\b(${monthNames})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s+(\\d{4}))?\\b`, "i");
const dayOfMonthPattern = /\b(?:tanggal|tgl\.?|on the)\s+(\d{1,2})(?:st|nd|rd|th)?\b/i;
const weekdayPattern = new RegExp(`\\b(next\\s+)?(${weekdayNames})\\b(\\s+depan\\b)?`, "gi");
const relativePattern = /\b(hari ini|today|besok|tomorrow|lusa)\b/i;

function pad(value: number) {
  return String(value).padStart(2, "0");
}

/** A calendar date, or null when the numbers do not form one. */
function makeDate(year: number, month: number, day: number): IsoDate | null {
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const date = `${year}-${pad(month)}-${pad(day)}`;
  return new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) === date ? date : null;
}

/** A date written without a year means the next time it comes round. */
function upcoming(today: IsoDate, month: number, day: number): IsoDate | null {
  const year = Number(today.slice(0, 4));
  const thisYear = makeDate(year, month, day);
  if (thisYear && thisYear >= today) return thisYear;
  return makeDate(year + 1, month, day);
}

function withYear(today: IsoDate, year: string | undefined, month: number, day: number) {
  if (!year) return upcoming(today, month, day);
  return makeDate(year.length === 2 ? 2000 + Number(year) : Number(year), month, day);
}

/** "Tanggal 20": this month if the 20th is still ahead, otherwise next month. */
function dayOfMonth(today: IsoDate, day: number): IsoDate | null {
  const year = Number(today.slice(0, 4));
  const month = Number(today.slice(5, 7));
  const thisMonth = makeDate(year, month, day);
  if (thisMonth && thisMonth >= today) return thisMonth;
  return month === 12 ? makeDate(year + 1, 1, day) : makeDate(year, month + 1, day);
}

/** A weekday means its next occurrence after today; "depan"/"next" means the one in next week. */
function nextWeekday(today: IsoDate, weekday: number, nextWeek: boolean): IsoDate {
  const date = addDays(today, (weekday - isoWeekday(today) + 7) % 7 || 7);
  return nextWeek && startOfWeek(date) === startOfWeek(today) ? addDays(date, 7) : date;
}

export interface FoundDate {
  date: IsoDate;
  /** The words that named the date, so they can be cut from the title. */
  match: string;
}

type DateReader = (text: string, today: IsoDate) => FoundDate | null;

function reader(pattern: RegExp, toDate: (found: RegExpMatchArray, today: IsoDate) => IsoDate | null): DateReader {
  return (text, today) => {
    const found = text.match(pattern);
    const date = found ? toDate(found, today) : null;
    return found && date ? { date, match: found[0] } : null;
  };
}

/** "Minggu" is Sunday only as "hari Minggu"; "minggu depan" and "minggu ini" mean a week. */
const readWeekday: DateReader = (text, today) => {
  for (const found of text.matchAll(weekdayPattern)) {
    const word = found[2].toLowerCase();
    if (word === "minggu" && !/hari\s+$/i.test(text.slice(0, found.index))) continue;
    return { date: nextWeekday(today, weekdays[word], Boolean(found[1] || found[3])), match: found[0] };
  }
  return null;
};

/** Most specific first: a full date wins over a weekday in the same line. */
const dateReaders: DateReader[] = [
  reader(isoPattern, (f) => makeDate(Number(f[1]), Number(f[2]), Number(f[3]))),
  reader(dayMonthPattern, (f, today) => withYear(today, f[3], months[f[2].toLowerCase()], Number(f[1]))),
  reader(monthDayPattern, (f, today) => withYear(today, f[3], months[f[1].toLowerCase()], Number(f[2]))),
  reader(dashPattern, (f, today) => withYear(today, f[3], Number(f[2]), Number(f[1]))),
  reader(slashPattern, (f, today) => withYear(today, f[3], Number(f[2]), Number(f[1]))),
  reader(dayOfMonthPattern, (f, today) => dayOfMonth(today, Number(f[1]))),
  readWeekday,
  reader(relativePattern, (f, today) => {
    const word = f[1].toLowerCase();
    return addDays(today, word === "lusa" ? 2 : word === "besok" || word === "tomorrow" ? 1 : 0);
  }),
];

export function findDueDate(text: string, today: IsoDate): FoundDate | null {
  for (const read of dateReaders) {
    const found = read(text, today);
    if (found) return found;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Hours and difficulty
// ---------------------------------------------------------------------------

const hoursPattern = /\b(\d+(?:[.,]\d+)?)\s*(jam|j|hours?|hrs?|menit|mnt|minutes?|mins?)\b/i;

export function findHours(text: string): { hours: number; match: string } | null {
  const found = text.match(hoursPattern);
  if (!found) return null;
  const value = Number(found[1].replace(",", "."));
  const minutes = /^m/i.test(found[2]);
  return { hours: minutes ? value / 60 : value, match: found[0] };
}

/** Checked in order: the first matching word sets the level. */
const difficultyRules: { level: Difficulty; words: string[] }[] = [
  { level: 5, words: ["skripsi", "tugas akhir", "thesis", "penelitian", "research", "proyek akhir", "capstone"] },
  { level: 4, words: ["proyek", "project", "laporan", "report", "makalah", "paper", "esai", "essay", "coding", "program", "aplikasi", "analisis", "analysis", "praktikum", "presentasi", "presentation", "jurnal"] },
  { level: 2, words: ["kuis", "quiz", "latihan", "exercise", "rangkum", "ringkas", "summary", "resume", "review", "baca", "read", "membaca"] },
];

export function guessDifficulty(text: string): { level: Difficulty; word: string | null } {
  const lower = text.toLowerCase();
  for (const rule of difficultyRules) {
    const word = rule.words.find((candidate) => new RegExp(`\\b${candidate}`, "i").test(lower));
    if (word) return { level: rule.level, word };
  }
  return { level: 3, word: null };
}

// ---------------------------------------------------------------------------
// Splitting text into tasks
// ---------------------------------------------------------------------------

const bulletPattern = /^\s*(?:\d{1,2}[.)]|[a-z][.)]|[-*•▪●◦–])\s+/i;
const deadlineWords = /\b(?:dikumpulkan|dikumpul|kumpul|deadline|tenggat|batas waktu|paling lambat|due(?: date)?|submit(?:ted)?)\b[:,]?/gi;
/** Joining words left hanging at the end once the date is cut out. */
const danglingWords = /(?:\s+(?:pada|on|by|tanggal|tgl\.?|hari|sebelum|sampai|before|untuk|for|di|at))+$/i;
const taskWords = /\b(?:tugas|laporan|kuis|quiz|ujian|uts|uas|esai|essay|makalah|proyek|project|presentasi|praktikum|report|assignment|homework|pr)\b/i;

/** Lines that start a new item: numbered, lettered or bulleted. */
function splitItems(text: string): string[] {
  const lines = text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const bulleted = lines.filter((line) => bulletPattern.test(line));

  if (bulleted.length >= 2) {
    const items: string[] = [];
    // Lines before the first bullet are the sheet's heading or intro.
    for (const line of lines.slice(lines.findIndex((line) => bulletPattern.test(line)))) {
      if (bulletPattern.test(line)) items.push(line);
      // A line under a bullet belongs to it (the deliverable's details).
      else items[items.length - 1] += ` ${line}`;
    }
    return items;
  }
  const taskLines = lines.filter((line) => taskWords.test(line) || hoursPattern.test(line));
  if (taskLines.length > 0) return taskLines;
  return lines.slice(0, 1);
}

const estimateWords = /\b(?:perkiraan|kira-kira|kurang lebih|sekitar|estimasi|about|around|approx\.?)\b/gi;
const edgePunctuation = /^[\s,.;:–-]+|[\s,.;:–-]+$/g;

/** The item without its numbering, date, hours and deadline wording: a short name. */
function cleanTitle(item: string, cut: string[]): string {
  let title = item.replace(bulletPattern, "");
  for (const part of cut) title = title.replace(part, " ");
  title = title
    .replace(deadlineWords, " ")
    .replace(estimateWords, " ")
    .replace(/\(\s*\)|\[\s*\]/g, " ")
    .replace(/\s+([,.;:])/g, "$1")
    .replace(/([,;:])(?=[.,;:])/g, "")
    .replace(/\s{2,}/g, " ");
  // Keep only the first sentence when an item runs on.
  const firstSentence = (title.split(/(?<=[.!?])\s/)[0] ?? title)
    .replace(edgePunctuation, "")
    .replace(danglingWords, "")
    .trim();
  const short = firstSentence.length > 80 ? `${firstSentence.slice(0, 77).trimEnd()}…` : firstSentence;
  return short.charAt(0).toUpperCase() + short.slice(1);
}

const localCopy: Record<Language, { note: string; reason: (word: string) => string; noReason: string }> = {
  id: {
    note: "Dibaca tanpa AI. Periksa nama, tenggat, dan jamnya.",
    reason: (word) => `Ada kata "${word}" di tugas ini.`,
    noReason: "Tidak ada petunjuk khusus, jadi dianggap tugas biasa.",
  },
  en: {
    note: "Read without the AI. Check the name, due date and hours.",
    reason: (word) => `The task mentions "${word}".`,
    noReason: "No particular hint, so it is treated as an ordinary task.",
  },
};

export function draftTasksLocally(text: string, context: { today: IsoDate; language: Language }): TaskDraft[] {
  const copy = localCopy[context.language];
  const drafts: TaskDraft[] = [];
  const seen = new Set<string>();

  for (const item of splitItems(text.slice(0, draftLimits.fileTextMaxLength))) {
    const due = findDueDate(item, context.today);
    const hours = findHours(item);
    const title = cleanTitle(item, [due?.match, hours?.match].filter((part): part is string => Boolean(part)));
    if (title.length < 3 || seen.has(title.toLowerCase())) continue;
    seen.add(title.toLowerCase());

    const difficulty = guessDifficulty(item);
    const description = item.replace(bulletPattern, "").trim();
    const draft = normalizeDeadlineDraft(
      {
        title,
        description: description.length > title.length + 10 ? description : "",
        dueDate: due?.date ?? null,
        estimatedHours: hours?.hours ?? null,
        difficulty: difficulty.level,
        notes: [copy.note],
      },
      { today: context.today, fallbackTitle: "" },
    );
    if (!draft?.title) continue;
    drafts.push({
      ...draft,
      difficultyReason: difficulty.word ? copy.reason(difficulty.word) : copy.noReason,
    });
    if (drafts.length >= draftLimits.maxTasks) break;
  }
  return drafts;
}
