"use client";

import { useId, useRef, useState, useTransition } from "react";
import { PiFileArrowUpBold, PiListPlusBold, PiTrashBold } from "react-icons/pi";
import { toast } from "sonner";
import { FormAlert, TextField } from "@/components/FormFields";
import { Button } from "@/components/ui/button";
import { createDeadlines } from "@/features/planner/actions";
import { plannerContent } from "@/features/planner/content";
import { addDays, type IsoDate } from "@/features/planner/domain/dates";
import { defaultDifficulty, type Difficulty } from "@/features/planner/domain/tasks";
import { deadlineLimits } from "@/features/planner/domain/validation";
import { taskContent } from "@/features/planner/task-content";
import { DifficultyMeter } from "@/features/planner/components/TaskMarks";
import { useLanguage } from "@/lib/preferences";
import { analyzeTaskFile, draftTasksFromText } from "../actions";
import { assistantContent, modelLabel } from "../content";
import { draftLimits, type TaskDraft } from "../drafts";
import { fileLimits } from "../file-kind";
import { toolsContent } from "../tools-content";

interface Row {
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

const textAreaClass =
  "w-full resize-y rounded-sm border-2 border-input bg-surface px-3 py-2 text-base placeholder:text-muted-foreground hover:border-foreground focus-visible:border-foreground md:text-sm";

/**
 * Several tasks at once. A pasted list or an assignment file becomes review
 * rows, one per task, each with its own due date, hours and difficulty.
 * Rows can also be added by hand, so the tool works without the assistant.
 */
export default function BatchComposer({ today, onSaved }: { today: IsoDate; onSaved: () => void }) {
  const language = useLanguage();
  const content = toolsContent[language].batch;
  const errors = { ...assistantContent[language].errors, ...toolsContent[language].errors };
  const fieldErrors = plannerContent[language].fieldErrors;
  const tasks = taskContent[language];
  const id = useId();
  const nextKey = useRef(1);

  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [rowErrors, setRowErrors] = useState<Record<number, Record<string, string>>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [model, setModel] = useState<string | null>(null);
  const [reading, startReading] = useTransition();
  const [saving, startSaving] = useTransition();
  const fileInput = useRef<HTMLInputElement>(null);

  const newRow = (draft?: TaskDraft): Row => ({
    key: nextKey.current++,
    title: draft?.title ?? "",
    description: draft?.description ?? "",
    dueDate: draft?.dueDate ?? "",
    hours: draft?.estimatedHours === null || draft === undefined ? "" : String(draft.estimatedHours),
    difficulty: draft?.difficulty ?? defaultDifficulty,
    reason: draft?.difficultyReason ?? "",
    notes: draft
      ? [
          ...draft.notes,
          ...(draft.dueDate ? [] : [content.missingDate]),
          ...(draft.estimatedHours === null ? [content.missingHours] : []),
        ]
      : [],
  });

  function receive(result: Awaited<ReturnType<typeof draftTasksFromText>>) {
    if (!result.ok) {
      setMessage(errors[result.code] ?? errors.upstream);
      return;
    }
    setRows((current) => [...current, ...result.data.map((draft) => newRow(draft))].slice(0, draftLimits.maxTasks));
    setRowErrors({});
    setModel(result.model);
  }

  function readText() {
    setMessage(null);
    startReading(async () => receive(await draftTasksFromText({ text, language })));
  }

  function readFile() {
    if (!file) return;
    setMessage(null);
    const formData = new FormData();
    formData.set("file", file);
    formData.set("language", language);
    startReading(async () => receive(await analyzeTaskFile(formData)));
  }

  function update(key: number, patch: Partial<Row>) {
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  }

  function save() {
    setMessage(null);
    startSaving(async () => {
      const result = await createDeadlines({
        tasks: rows.map((row) => ({
          title: row.title,
          description: row.description,
          dueDate: row.dueDate,
          estimatedHours: row.hours,
          difficulty: row.difficulty,
        })),
      });
      if (result.ok) {
        toast.success(content.saved(result.data.count));
        setRows([]);
        setModel(null);
        setText("");
        setFile(null);
        if (fileInput.current) fileInput.current.value = "";
        onSaved();
        return;
      }
      setRowErrors(result.rows ?? {});
      setMessage(result.rows ? content.fixRows : (errors[result.code] ?? errors.save_failed));
    });
  }

  const tooBig = file !== null && file.size > fileLimits.maxBytes;

  return (
    <div className="grid gap-6">
      <div className="grid gap-2">
        <label htmlFor={`${id}-text`} className="text-sm font-bold">
          {content.textLabel}
        </label>
        <textarea
          id={`${id}-text`}
          rows={4}
          value={text}
          maxLength={draftLimits.textMaxLength}
          placeholder={content.textPlaceholder}
          className={`min-h-24 ${textAreaClass}`}
          onChange={(event) => setText(event.target.value)}
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            className="h-11"
            disabled={reading || text.trim().length < 3}
            onClick={readText}
          >
            <PiListPlusBold aria-hidden />
            {reading ? content.textPending : content.textSubmit}
          </Button>
          <span className="text-xs tabular-nums text-muted-foreground" aria-hidden>
            {text.length}/{draftLimits.textMaxLength}
          </span>
        </div>
      </div>

      <p className="batch-or" aria-hidden>
        {content.or}
      </p>

      <div className="grid gap-2">
        <label htmlFor={`${id}-file`} className="text-sm font-bold">
          {content.fileLabel}
        </label>
        <input
          ref={fileInput}
          id={`${id}-file`}
          type="file"
          accept={fileLimits.accept}
          aria-describedby={`${id}-file-hint`}
          className="file-input"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <p id={`${id}-file-hint`} className="text-xs leading-relaxed text-muted-foreground">
          {tooBig ? errors.file_too_large : content.fileHint} {content.privacy}
        </p>
        <div>
          <Button
            type="button"
            variant="outline"
            className="h-11"
            disabled={reading || !file || tooBig}
            onClick={readFile}
          >
            <PiFileArrowUpBold aria-hidden />
            {reading ? content.filePending : content.fileSubmit}
          </Button>
        </div>
      </div>

      <div aria-live="polite">
        {message && <FormAlert>{message}</FormAlert>}
      </div>

      <section aria-labelledby={`${id}-review`} className="grid gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 id={`${id}-review`} className="text-base font-extrabold">
              {content.reviewTitle(rows.length)}
            </h3>
            {rows.length > 0 && <p className="text-sm text-muted-foreground">{content.reviewIntro}</p>}
            {rows.length > 0 && model && (
              <p className="mt-1 text-xs text-muted-foreground">{content.source(modelLabel(model))}</p>
            )}
          </div>
          <Button
            type="button"
            variant="ghost"
            className="h-11"
            disabled={rows.length >= draftLimits.maxTasks}
            onClick={() => setRows((current) => [...current, newRow()])}
          >
            {content.addRow}
          </Button>
        </div>

        {rows.length === 0 ? (
          <p className="rounded-sm border-2 border-dashed border-input p-4 text-sm text-muted-foreground">
            {content.empty}
          </p>
        ) : (
          <ol className="grid gap-4">
            {rows.map((row, index) => {
              const errorsOf = rowErrors[index] ?? {};
              const fieldError = (name: string) =>
                errorsOf[name] ? (fieldErrors[errorsOf[name]] ?? fieldErrors.invalid_number) : undefined;
              const prefix = `${id}-row-${row.key}`;
              return (
                <li key={row.key} className="batch-row">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-extrabold text-muted-foreground">{content.rowLabel(index + 1)}</p>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-11"
                      aria-label={content.remove(row.title)}
                      onClick={() => setRows((current) => current.filter((item) => item.key !== row.key))}
                    >
                      <PiTrashBold aria-hidden />
                    </Button>
                  </div>
                  <TextField
                    id={`${prefix}-title`}
                    label={content.title}
                    maxLength={deadlineLimits.titleMaxLength}
                    value={row.title}
                    onChange={(event) => update(row.key, { title: event.target.value })}
                    error={fieldError("title")}
                  />
                  <div className="grid gap-4 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)_minmax(0,1.2fr)]">
                    <TextField
                      id={`${prefix}-due`}
                      type="date"
                      label={content.dueDate}
                      min={today}
                      max={addDays(today, deadlineLimits.maxDaysAhead)}
                      value={row.dueDate}
                      onChange={(event) => update(row.key, { dueDate: event.target.value })}
                      error={fieldError("dueDate")}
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
                      onChange={(event) => update(row.key, { hours: event.target.value })}
                      error={fieldError("estimatedHours")}
                    />
                    <div className="grid content-start gap-2">
                      <label htmlFor={`${prefix}-difficulty`} className="text-sm font-bold">
                        {content.difficulty}
                      </label>
                      <select
                        id={`${prefix}-difficulty`}
                        value={row.difficulty}
                        className="h-11 w-full rounded-sm border-2 border-input bg-surface px-2 text-base hover:border-foreground focus-visible:border-foreground md:text-sm"
                        onChange={(event) => update(row.key, { difficulty: Number(event.target.value) as Difficulty })}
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
                      onChange={(event) => update(row.key, { description: event.target.value })}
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
            })}
          </ol>
        )}

        {rows.length > 0 && (
          <div>
            <Button type="button" size="lg" className="h-11" disabled={saving} onClick={save}>
              {saving ? content.saving : content.saveAll(rows.length)}
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
