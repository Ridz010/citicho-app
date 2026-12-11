"use client";

import { useId, useRef, useState, useTransition } from "react";
import { PiFileArrowUpBold, PiListPlusBold, PiWifiSlashBold } from "react-icons/pi";
import { toast } from "sonner";
import { FormAlert } from "@/components/FormFields";
import { Button } from "@/components/ui/button";
import { createDeadlines } from "@/features/planner/actions";
import { plannerContent } from "@/features/planner/content";
import type { IsoDate } from "@/features/planner/domain/dates";
import { StepHeading } from "@/features/planner/components/primitives";
import { useLanguage, type Language } from "@/lib/preferences";
import { assistantContent, modelLabel } from "../content";
import { draftLimits, type TaskDraft } from "../drafts";
import { fileLimits } from "../file-kind";
import type { OcrProgress } from "../ocr";
import { toolsContent } from "../tools-content";
import { DraftRow, rowFromDraft, textAreaClass, type Row } from "./DraftRow";
import { useTaskReader, type ReadOutcome, type ReadSource } from "./useTaskReader";

type Source = "file" | "text";

/**
 * Several tasks at once. A pasted list or an assignment file becomes review
 * rows, one per task, each with its own due date, hours and difficulty.
 * The assistant reads first; without it (quota gone, or by choice) the text
 * is read on the device, photos through OCR. Rows can also be added by hand.
 */
export default function BatchComposer({ today, onSaved }: { today: IsoDate; onSaved: () => void }) {
  const language = useLanguage();
  const content = toolsContent[language].batch;
  const ways = toolsContent[language].composer;
  const errors: Record<string, string> = { ...assistantContent[language].errors, ...toolsContent[language].errors };
  const fieldErrors = plannerContent[language].fieldErrors;
  const id = useId();
  const nextKey = useRef(1);
  const fileInput = useRef<HTMLInputElement>(null);

  const [source, setSource] = useState<Source>("file");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [rowErrors, setRowErrors] = useState<Record<number, Record<string, string>>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<ReadOutcome | null>(null);
  const [saving, startSaving] = useTransition();
  const reader = useTaskReader({ today, language });

  const newRow = (draft?: TaskDraft) => rowFromDraft(nextKey.current++, language, draft);

  function read(local: boolean) {
    const input: ReadSource | null =
      source === "text" ? { kind: "text", text } : file ? { kind: "file", file } : null;
    if (!input) return;
    setMessage(null);
    reader.read(input, { local }, (result) => {
      if (!result.ok) {
        setMessage(errors[result.code] ?? errors.upstream);
        return;
      }
      setRows((current) => [...current, ...result.drafts.map((draft) => newRow(draft))].slice(0, draftLimits.maxTasks));
      setRowErrors({});
      setOutcome(result.outcome);
    });
  }

  function update(key: number, patch: Partial<Row>) {
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  }

  function reset() {
    setRows([]);
    setOutcome(null);
    setText("");
    setFile(null);
    if (fileInput.current) fileInput.current.value = "";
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
        reset();
        onSaved();
        return;
      }
      setRowErrors(result.rows ?? {});
      setMessage(result.rows ? content.fixRows : (errors[result.code] ?? errors.save_failed));
    });
  }

  const tooBig = file !== null && file.size > fileLimits.maxBytes;
  const ready = source === "text" ? text.trim().length >= 3 : file !== null && !tooBig;
  const busy = reader.reading;

  return (
    <div className="grid gap-6">
      <StepHeading n={1} label={ways.step(1)}>
        {content.sourceStep}
      </StepHeading>
      {/* One source at a time: testers did not know which of two boxes to fill. */}
      <fieldset className="mode-switch -mt-3">
        <legend className="sr-only">{content.sourceLabel}</legend>
        {(["file", "text"] as const).map((option) => (
          <label key={option} data-checked={source === option ? "" : undefined}>
            <input
              type="radio"
              name={`${id}-source`}
              value={option}
              checked={source === option}
              onChange={() => setSource(option)}
              className="sr-only"
            />
            {option === "file" ? <PiFileArrowUpBold aria-hidden className="mr-2" /> : <PiListPlusBold aria-hidden className="mr-2" />}
            {content.sources[option]}
          </label>
        ))}
      </fieldset>

      <div className="grid gap-2">
        {source === "text" ? (
          <>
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
            <span className="justify-self-end text-xs tabular-nums text-muted-foreground" aria-hidden>
              {text.length}/{draftLimits.textMaxLength}
            </span>
          </>
        ) : (
          <>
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
              {tooBig ? errors.file_too_large : content.fileHint}
            </p>
            <p className="text-xs leading-snug">{content.notAttached}</p>
          </>
        )}

        <div className="mt-1 flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" className="h-11" disabled={busy || !ready} onClick={() => read(false)}>
            {source === "text" ? <PiListPlusBold aria-hidden /> : <PiFileArrowUpBold aria-hidden />}
            {busy ? (source === "text" ? content.textPending : content.filePending) : source === "text" ? content.textSubmit : content.fileSubmit}
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="h-11"
            disabled={busy || !ready}
            aria-describedby={`${id}-offline-hint`}
            onClick={() => read(true)}
          >
            <PiWifiSlashBold aria-hidden />
            {content.offline.action}
          </Button>
        </div>
        <p id={`${id}-offline-hint`} className="max-w-xl text-xs leading-relaxed text-muted-foreground">
          {content.offline.hint}
        </p>
      </div>

      <div aria-live="polite" className="grid gap-3 empty:hidden">
        {reader.ocr && <OcrMeter progress={reader.ocr} language={language} />}
        {message && <FormAlert>{message}</FormAlert>}
      </div>

      <section aria-labelledby={`${id}-review`} className="grid gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="grid gap-1">
            <StepHeading n={2} label={ways.step(2)} id={`${id}-review`}>
              {content.reviewStep}
            </StepHeading>
            <p className="text-sm font-bold tabular-nums">{content.reviewTitle(rows.length)}</p>
            {rows.length > 0 && <p className="text-sm text-muted-foreground">{content.reviewIntro}</p>}
            {rows.length > 0 && outcome && <OutcomeNote outcome={outcome} language={language} />}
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
          <p className="rounded-sm border-2 border-dashed border-input p-4 text-sm text-muted-foreground">{content.empty}</p>
        ) : (
          <ol className="grid gap-4">
            {rows.map((row, index) => (
              <DraftRow
                key={row.key}
                row={row}
                index={index}
                idPrefix={id}
                today={today}
                language={language}
                errorOf={(field) => {
                  const code = rowErrors[index]?.[field];
                  return code ? (fieldErrors[code] ?? fieldErrors.invalid_number) : undefined;
                }}
                onChange={(patch) => update(row.key, patch)}
                onRemove={() => setRows((current) => current.filter((item) => item.key !== row.key))}
              />
            ))}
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

/** Download, then recognition: two phases, one bar. */
function OcrMeter({ progress, language }: { progress: OcrProgress; language: Language }) {
  const copy = toolsContent[language].batch.offline;
  const percent = Math.round(progress.progress * 100);
  const loading = progress.phase === "loading";
  return (
    <div className="grid gap-2 rounded-sm border-2 border-dashed border-input p-3">
      <p className="text-sm font-bold">{loading ? copy.ocrLoading : copy.ocrReading(percent)}</p>
      <div
        role="progressbar"
        aria-label={loading ? copy.ocrLoading : copy.ocrReading(percent)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={loading ? undefined : percent}
        className="h-3 overflow-hidden rounded-sm border-2 border-foreground bg-surface"
      >
        <div
          className={`h-full bg-accent transition-[width] duration-300 motion-reduce:transition-none ${loading ? "w-1/4 motion-safe:animate-pulse" : ""}`}
          style={loading ? undefined : { width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function OutcomeNote({ outcome, language }: { outcome: ReadOutcome; language: Language }) {
  const batch = toolsContent[language].batch;
  if (outcome.via === "assistant") {
    return <p className="mt-1 text-xs text-muted-foreground">{batch.source(modelLabel(outcome.model))}</p>;
  }
  if (outcome.reason === null) {
    return <p className="mt-1 text-xs text-muted-foreground">{batch.offline.chosen}</p>;
  }
  const reasons = batch.offline.reasons;
  const reason = outcome.reason === "quota" || outcome.reason === "rate_limited" ? reasons[outcome.reason] : reasons.other;
  return (
    <p className="mt-1 flex gap-2 rounded-sm border-2 border-foreground bg-accent px-3 py-2 text-xs leading-relaxed text-accent-foreground">
      <PiWifiSlashBold aria-hidden className="mt-0.5 shrink-0" />
      {batch.offline.fellBack(reason)}
    </p>
  );
}
