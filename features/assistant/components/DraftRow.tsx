"use client";

import { PiTrashBold } from "react-icons/pi";
import { TextField } from "@/components/FormFields";
import { Button } from "@/components/ui/button";
import { addDays, type IsoDate } from "@/features/planner/domain/dates";
import { defaultDifficulty, type Difficulty } from "@/features/planner/domain/tasks";
import { deadlineLimits } from "@/features/planner/domain/validation";
import { DifficultyMeter } from "@/features/planner/components/TaskMarks";
import { taskContent } from "@/features/planner/task-content";
import type { Language } from "@/lib/preferences";
import type { TaskDraft } from "../drafts";
import { toolsContent } from "../tools-content";

/** One editable task in the review list. Numbers stay strings until saved. */
export interface Row {
  key: number;
  title: string;
  description: string;
  dueDate: string;
  hours: string;
  difficulty: Difficulty;
  reason: string;
  notes: string[];
}

const difficulties: Difficulty[] = [1, 2, 3, 4, 5];

export const textAreaClass =
  "w-full resize-y rounded-sm border-2 border-input bg-surface px-3 py-2 text-base placeholder:text-muted-foreground hover:border-foreground focus-visible:border-foreground md:text-sm";

/** A row from a draft, or an empty one, with notes for what is still missing. */
export function rowFromDraft(key: number, language: Language, draft?: TaskDraft): Row {
  const content = toolsContent[language].batch;
  return {
    key,
    title: draft?.title ?? "",
    description: draft?.description ?? "",
    dueDate: draft?.dueDate ?? "",
    hours: draft?.estimatedHours == null ? "" : String(draft.estimatedHours),
    difficulty: draft?.difficulty ?? defaultDifficulty,
    reason: draft?.difficultyReason ?? "",
    notes: draft
      ? [
          ...draft.notes,
          ...(draft.dueDate ? [] : [content.missingDate]),
          ...(draft.estimatedHours === null ? [content.missingHours] : []),
        ]
      : [],
  };
}

interface DraftRowProps {
  row: Row;
  index: number;
  idPrefix: string;
  today: IsoDate;
  language: Language;
  /** Field name to message, from the last failed save. */
  errorOf: (field: string) => string | undefined;
  onChange: (patch: Partial<Row>) => void;
  onRemove: () => void;
}

export function DraftRow({ row, index, idPrefix, today, language, errorOf, onChange, onRemove }: DraftRowProps) {
  const content = toolsContent[language].batch;
  const tasks = taskContent[language];
  const prefix = `${idPrefix}-row-${row.key}`;

  return (
    <li className="grid gap-4 rounded-sm border-2 border-foreground bg-paper p-3.5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-extrabold text-muted-foreground">{content.rowLabel(index + 1)}</p>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-11"
          aria-label={content.remove(row.title)}
          onClick={onRemove}
        >
          <PiTrashBold aria-hidden />
        </Button>
      </div>
      <TextField
        id={`${prefix}-title`}
        label={content.title}
        maxLength={deadlineLimits.titleMaxLength}
        value={row.title}
        onChange={(event) => onChange({ title: event.target.value })}
        error={errorOf("title")}
      />
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <TextField
          id={`${prefix}-due`}
          type="date"
          label={content.dueDate}
          min={today}
          max={addDays(today, deadlineLimits.maxDaysAhead)}
          value={row.dueDate}
          onChange={(event) => onChange({ dueDate: event.target.value })}
          error={errorOf("dueDate")}
        />
        <TextField
          id={`${prefix}-hours`}
          type="number"
          inputMode="decimal"
          label={content.hours}
          min={deadlineLimits.minHours}
          max={deadlineLimits.maxHours}
          step={0.5}
          value={row.hours}
          onChange={(event) => onChange({ hours: event.target.value })}
          error={errorOf("estimatedHours")}
        />
        <div className="grid content-start gap-2">
          <label htmlFor={`${prefix}-difficulty`} className="text-sm font-bold">
            {content.difficulty}
          </label>
          <select
            id={`${prefix}-difficulty`}
            value={row.difficulty}
            className="h-11 w-full rounded-sm border-2 border-input bg-surface px-2 text-base hover:border-foreground focus-visible:border-foreground md:text-sm"
            onChange={(event) => onChange({ difficulty: Number(event.target.value) as Difficulty })}
          >
            {difficulties.map((level) => (
              <option key={level} value={level}>
                {level} · {tasks.difficulty.levels[level]}
              </option>
            ))}
          </select>
          <DifficultyMeter value={row.difficulty} className="text-xs" />
        </div>
      </div>
      {row.reason && (
        <p className="text-sm leading-relaxed">
          <span className="font-bold">{content.why}</span> {row.reason}
        </p>
      )}
      <div className="grid gap-2">
        <label htmlFor={`${prefix}-description`} className="text-sm font-bold">
          {tasks.description.label}
        </label>
        <textarea
          id={`${prefix}-description`}
          rows={2}
          maxLength={deadlineLimits.descriptionMaxLength}
          value={row.description}
          className={`min-h-16 ${textAreaClass}`}
          onChange={(event) => onChange({ description: event.target.value })}
        />
      </div>
      {row.notes.length > 0 && (
        <ul className="list-disc pl-5 text-sm text-muted-foreground">
          {row.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
    </li>
  );
}
