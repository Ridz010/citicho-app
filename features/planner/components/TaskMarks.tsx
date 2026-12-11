"use client";

import { useLanguage } from "@/lib/preferences";
import { cn } from "@/lib/utils";
import type { IsoDate } from "../domain/dates";
import { difficulties, taskPriority, type Difficulty } from "../domain/tasks";
import { taskContent } from "../task-content";

/**
 * Difficulty is drawn with the same square as a 30-minute cell, stacked
 * like a ruler: one to five marks. The word is always written beside it.
 */
export function DifficultyMeter({ value, className }: { value: Difficulty; className?: string }) {
  const content = taskContent[useLanguage()];
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-semibold", className)}>
      <span className="difficulty-meter" aria-hidden>
        {difficulties.map((level) => (
          <span key={level} data-on={level <= value ? "" : undefined} />
        ))}
      </span>
      {content.difficulty.levels[value]}
    </span>
  );
}

/** Five radio chips. Native radios, so arrow keys move between them. */
export function DifficultyField({
  name,
  value,
  onChange,
  idPrefix,
}: {
  name: string;
  value: Difficulty;
  onChange: (value: Difficulty) => void;
  idPrefix: string;
}) {
  const content = taskContent[useLanguage()];
  return (
    <fieldset aria-describedby={`${idPrefix}-difficulty-hint`}>
      <legend className="text-sm font-bold">{content.difficulty.label}</legend>
      <p id={`${idPrefix}-difficulty-hint`} className="mt-1 text-sm text-muted-foreground">
        {content.difficulty.hint}
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2 min-[420px]:grid-cols-5">
        {difficulties.map((level) => {
          const checked = level === value;
          return (
            <label
              key={level}
              className={cn(
                "grid min-h-14 cursor-pointer content-between gap-1.5 rounded-sm border-2 p-2 text-xs font-bold has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
                checked
                  ? "border-foreground bg-surface shadow-control"
                  : "border-dashed border-input text-muted-foreground hover:border-foreground",
              )}
            >
              <input
                type="radio"
                name={name}
                value={level}
                checked={checked}
                onChange={() => onChange(level)}
                className="sr-only"
              />
              <span className="difficulty-meter" aria-hidden>
                {difficulties.map((mark) => (
                  <span key={mark} data-on={mark <= level ? "" : undefined} />
                ))}
              </span>
              <span>{content.difficulty.levels[level]}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Priority with its reason in words, so the ranking can be checked by hand. */
export function PriorityTag({
  task,
  today,
}: {
  task: { dueDate: IsoDate; difficulty: Difficulty };
  today: IsoDate;
}) {
  const content = taskContent[useLanguage()];
  const priority = taskPriority(task, today);
  const reasons = priority.reasons.length
    ? priority.reasons.map((reason) => content.priority.reasons[reason](priority.daysLeft)).join(", ")
    : content.priority.none;

  return (
    <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs">
      <span className="priority-tag" data-level={priority.level}>
        {content.priority.levels[priority.level]}
      </span>
      <span className="text-muted-foreground">{reasons}</span>
    </span>
  );
}
