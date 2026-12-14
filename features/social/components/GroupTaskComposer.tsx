"use client";

import { useId, useRef, useState, useTransition } from "react";
import type { IconType } from "react-icons";
import { PiChatTextBold, PiFileArrowUpBold, PiFilesBold, PiListPlusBold, PiPencilSimpleBold, PiPencilSimpleLineBold, PiPlusBold, PiWifiSlashBold, PiXBold } from "react-icons/pi";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { fallbackCodes, fileForm, readSourceText, type ReadSource } from "@/features/assistant/components/useTaskReader";
import { assistantContent, modelLabel } from "@/features/assistant/content";
import { fileLimits } from "@/features/assistant/file-kind";
import { draftTasksLocally } from "@/features/assistant/local-drafts";
import type { OcrProgress } from "@/features/assistant/ocr";
import { toolsContent } from "@/features/assistant/tools-content";
import { StepHeading } from "@/features/planner/components/primitives";
import { DifficultyField } from "@/features/planner/components/TaskMarks";
import { formatHours } from "@/features/planner/content";
import { addDays, type IsoDate } from "@/features/planner/domain/dates";
import { defaultDifficulty, type Difficulty } from "@/features/planner/domain/tasks";
import { useLanguage, type Language } from "@/lib/preferences";
import { draftGroupTaskFromFile, draftGroupTaskFromText } from "../assistant-actions";
import { socialError } from "../content";
import { groupDraftFromTaskDrafts, groupDraftLimits, type GroupTaskDraft } from "../domain/group-task-draft";
import { groupTaskEditSchema, groupTaskInputSchema, groupTaskLimits, type GroupTask } from "../domain/group-tasks";
import { createGroupTask, updateGroupTask } from "../task-actions";
import { groupTaskContent } from "../task-content";
import { fieldClass } from "./shared";

type Mode = "manual" | "sentence" | "file";

/** The same three ways in as a personal task, each with its own icon colour. */
const modes: { value: Mode; icon: IconType; tone: string }[] = [
  { value: "manual", icon: PiPencilSimpleLineBold, tone: "bg-accent text-accent-foreground" },
  { value: "sentence", icon: PiChatTextBold, tone: "bg-comfortable text-comfortable-foreground" },
  { value: "file", icon: PiFilesBold, tone: "bg-surface text-foreground" },
];

const modeStorageKey = "citicho-group-composer-mode";

function rememberedMode(): Mode | null {
  try {
    const stored = window.localStorage.getItem(modeStorageKey);
    return modes.some((mode) => mode.value === stored) ? (stored as Mode) : null;
  } catch {
    return null;
  }
}

type DraftPart = { key: number; title: string; hours: string };

interface FormValues {
  title: string;
  description: string;
  dueDate: IsoDate;
  difficulty: Difficulty;
  parts: DraftPart[];
}

function blankValues(today: IsoDate): FormValues {
  return { title: "", description: "", dueDate: addDays(today, 7), difficulty: defaultDifficulty, parts: [{ key: 0, title: "", hours: "2" }] };
}

function valuesFromDraft(draft: GroupTaskDraft, current: FormValues): FormValues {
  return {
    title: draft.title,
    description: draft.description,
    dueDate: draft.dueDate ?? current.dueDate,
    difficulty: draft.difficulty ?? current.difficulty,
    parts: draft.parts.map((part, index) => ({ key: index, title: part.title, hours: String(part.hours) })),
  };
}

/** What the reader left above the form: where the draft came from and what to check. */
type Filled =
  | { via: "assistant"; model: string; draft: GroupTaskDraft }
  | { via: "local"; reason: string | null; draft: GroupTaskDraft }
  | { via: "error"; message: string };

/**
 * "Tugas kelompok baru": the three ways of the personal composer (fill in,
 * one sentence, file or text), all ending in one form to check. The
 * assistant only fills the form; the task is created when the person
 * presses Create, and no part reaches a planner until someone takes it.
 */
export function CreateGroupTaskSheet({ groupId, today, memberCount }: { groupId: string; today: IsoDate; memberCount: number }) {
  const language = useLanguage();
  const content = groupTaskContent[language];
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode | null>(null);
  const [values, setValues] = useState<FormValues>(() => blankValues(today));
  const [filled, setFilled] = useState<Filled | null>(null);
  // Remounts the form when a draft arrives, so its inputs show the new values.
  const [formKey, setFormKey] = useState(0);

  function openSheet(next: boolean) {
    setOpen(next);
    if (next && mode === null) setMode(rememberedMode());
  }

  function choose(next: Mode) {
    setMode(next);
    setFilled(null);
    try {
      window.localStorage.setItem(modeStorageKey, next);
    } catch {
      // Private mode: the choice simply is not remembered.
    }
  }

  function applyDraft(result: Filled) {
    setFilled(result);
    if (result.via !== "error") {
      setValues((current) => valuesFromDraft(result.draft, current));
      setFormKey((key) => key + 1);
    }
  }

  function done() {
    setOpen(false);
    setValues(blankValues(today));
    setFilled(null);
    setFormKey((key) => key + 1);
  }

  return (
    <Sheet open={open} onOpenChange={openSheet}>
      <SheetTrigger asChild>
        <Button variant="secondary" className="min-h-11 px-4">
          <PiPlusBold aria-hidden />
          {content.create.open}
        </Button>
      </SheetTrigger>
      <SheetContent className="overflow-y-auto sm:max-w-2xl">
        <SheetHeader className="pr-14">
          <SheetTitle className="sheet-title">{content.create.title}</SheetTitle>
          <SheetDescription>{content.composer.intro}</SheetDescription>
        </SheetHeader>
        <div className="grid gap-6 px-4 pb-8">
          <fieldset className="grid gap-2">
            <legend className="mb-2 text-sm font-extrabold">{content.composer.question}</legend>
            {modes.map(({ value: option, icon: Icon, tone }) => (
              <label
                key={option}
                data-checked={mode === option ? "" : undefined}
                className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-start gap-3 rounded-sm border-2 border-input bg-surface px-3.5 py-3 transition-[border-color,box-shadow,translate] duration-150 hover:border-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring data-checked:border-foreground data-checked:bg-paper data-checked:shadow-[3px_3px_0_var(--foreground)] motion-safe:data-checked:-translate-px motion-reduce:transition-none"
              >
                <input type="radio" name="group-composer-mode" value={option} checked={mode === option} onChange={() => choose(option)} className="sr-only" />
                <Icon aria-hidden className={`size-9 rounded-full border-2 border-foreground p-[0.45rem] ${tone}`} />
                <span className="grid gap-0.5">
                  <span className="text-[0.9375rem] font-extrabold">{content.composer.choices[option].title}</span>
                  <span className="text-[0.8125rem] leading-[1.45] text-muted-foreground">{content.composer.choices[option].body}</span>
                </span>
              </label>
            ))}
          </fieldset>

          {!mode && <p className="rounded-sm border-2 border-dashed border-input p-4 text-sm text-muted-foreground">{content.composer.pickFirst}</p>}

          {mode === "sentence" && (
            <SentenceStep groupId={groupId} today={today} memberCount={memberCount} language={language} onFilled={applyDraft} />
          )}
          {mode === "file" && <FileStep groupId={groupId} today={today} memberCount={memberCount} language={language} onFilled={applyDraft} />}
          {mode && mode !== "manual" && filled && <FilledNote filled={filled} language={language} />}
          {mode && (
            <div className="grid gap-4">
              {mode !== "manual" && (
                <StepHeading n={2} label={toolsContent[language].composer.step(2)}>
                  {content.composer.formStep}
                </StepHeading>
              )}
              <CreateForm key={formKey} groupId={groupId} today={today} initial={values} language={language} onSaved={done} />
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function errorText(language: Language, code: string) {
  const all: Record<string, string> = { ...assistantContent[language].errors, ...toolsContent[language].errors };
  return all[code] ?? socialError(language, code);
}

/**
 * Reads a source for the group: the assistant first, or on request (and when
 * it is out) the rule-based reader on the device, whose found tasks become
 * parts of one group task.
 */
function useGroupReader({ groupId, today, memberCount, language }: { groupId: string; today: IsoDate; memberCount: number; language: Language }) {
  const [reading, startReading] = useTransition();
  const [ocr, setOcr] = useState<OcrProgress | null>(null);
  const content = groupTaskContent[language].composer;

  async function readLocally(source: ReadSource, reason: string | null, fallbackTitle: string): Promise<Filled> {
    const text = await readSourceText(source, setOcr);
    if (!text.ok) return { via: "error", message: errorText(language, text.code) };
    const draft = groupDraftFromTaskDrafts(draftTasksLocally(text.text, { today, language }), { memberCount, fallbackTitle, language });
    return draft ? { via: "local", reason, draft } : { via: "error", message: content.localEmpty };
  }

  function read(source: ReadSource, options: { local: boolean; sentence?: boolean }, onDone: (result: Filled) => void) {
    const fallbackTitle = source.kind === "file" ? source.file.name.replace(/\.[^.]+$/, "") : "";
    startReading(async () => {
      if (options.local) return onDone(await readLocally(source, null, fallbackTitle));
      const result =
        source.kind === "text"
          ? await draftGroupTaskFromText({ groupId, text: source.text, language, source: options.sentence ? "sentence" : "text" })
          : await draftGroupTaskFromFile(withGroup(fileForm(source.file, language), groupId));
      if (result.ok) return onDone({ via: "assistant", model: result.model, draft: result.data });
      onDone(fallbackCodes.has(result.code) ? await readLocally(source, result.code, fallbackTitle) : { via: "error", message: errorText(language, result.code) });
    });
  }

  return { read, reading, ocr };
}

function withGroup(form: FormData, groupId: string) {
  form.set("groupId", groupId);
  return form;
}

function SentenceStep({
  groupId,
  today,
  memberCount,
  language,
  onFilled,
}: {
  groupId: string;
  today: IsoDate;
  memberCount: number;
  language: Language;
  onFilled: (result: Filled) => void;
}) {
  const content = groupTaskContent[language].composer;
  const id = useId();
  const [text, setText] = useState("");
  const reader = useGroupReader({ groupId, today, memberCount, language });

  return (
    <div className="grid gap-3">
      <StepHeading n={1} label={toolsContent[language].composer.step(1)}>
        {content.sentenceStep}
      </StepHeading>
      <div className="grid gap-2 rounded-md border-2 border-dashed border-input p-3">
        <label htmlFor={`${id}-text`} className="sr-only">
          {content.sentenceLabel}
        </label>
        <textarea
          id={`${id}-text`}
          value={text}
          maxLength={groupDraftLimits.sentenceMaxLength}
          rows={2}
          placeholder={content.sentencePlaceholder}
          aria-describedby={`${id}-hint`}
          className={`min-h-16 resize-y py-2 ${fieldClass}`}
          onChange={(event) => setText(event.target.value)}
        />
        <p id={`${id}-hint`} className="text-xs leading-relaxed text-muted-foreground">
          {content.sentenceHint}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-11"
            disabled={reader.reading || text.trim().length < 3}
            onClick={() => reader.read({ kind: "text", text }, { local: false, sentence: true }, onFilled)}
          >
            {reader.reading ? content.reading : content.readAi}
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="h-11"
            disabled={reader.reading || text.trim().length < 3}
            onClick={() => reader.read({ kind: "text", text }, { local: true }, onFilled)}
          >
            <PiWifiSlashBold aria-hidden />
            {content.readLocal}
          </Button>
          <span className="text-xs tabular-nums text-muted-foreground" aria-hidden>
            {text.length}/{groupDraftLimits.sentenceMaxLength}
          </span>
        </div>
      </div>
    </div>
  );
}

function FileStep({
  groupId,
  today,
  memberCount,
  language,
  onFilled,
}: {
  groupId: string;
  today: IsoDate;
  memberCount: number;
  language: Language;
  onFilled: (result: Filled) => void;
}) {
  const content = groupTaskContent[language].composer;
  const batch = toolsContent[language].batch;
  const id = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const [source, setSource] = useState<"file" | "text">("file");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const reader = useGroupReader({ groupId, today, memberCount, language });

  const tooBig = file !== null && file.size > fileLimits.maxBytes;
  const ready = source === "text" ? text.trim().length >= 3 : file !== null && !tooBig;
  const input: ReadSource | null = source === "text" ? { kind: "text", text } : file ? { kind: "file", file } : null;

  return (
    <div className="grid gap-3">
      <StepHeading n={1} label={toolsContent[language].composer.step(1)}>
        {content.sourceStep}
      </StepHeading>
      <fieldset className="mode-switch">
        <legend className="sr-only">{batch.sourceLabel}</legend>
        {(["file", "text"] as const).map((option) => (
          <label key={option} data-checked={source === option ? "" : undefined}>
            <input type="radio" name={`${id}-source`} value={option} checked={source === option} onChange={() => setSource(option)} className="sr-only" />
            {option === "file" ? <PiFileArrowUpBold aria-hidden className="mr-2" /> : <PiListPlusBold aria-hidden className="mr-2" />}
            {option === "file" ? batch.sources.file : content.textLabel}
          </label>
        ))}
      </fieldset>

      {source === "text" ? (
        <div className="grid gap-2">
          <label htmlFor={`${id}-text`} className="text-sm font-bold">
            {content.textLabel}
          </label>
          <textarea
            id={`${id}-text`}
            rows={5}
            value={text}
            maxLength={groupDraftLimits.textMaxLength}
            placeholder={content.textPlaceholder}
            className={`min-h-28 py-2 ${fieldClass}`}
            onChange={(event) => setText(event.target.value)}
          />
          <span className="justify-self-end text-xs tabular-nums text-muted-foreground" aria-hidden>
            {text.length}/{groupDraftLimits.textMaxLength}
          </span>
        </div>
      ) : (
        <div className="grid gap-2">
          <label htmlFor={`${id}-file`} className="text-sm font-bold">
            {batch.fileLabel}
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
            {tooBig ? errorText(language, "file_too_large") : batch.fileHint}
          </p>
          <p className="text-xs leading-snug">{batch.notAttached}</p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" className="h-11" disabled={reader.reading || !ready || !input} onClick={() => input && reader.read(input, { local: false }, onFilled)}>
          {source === "text" ? <PiListPlusBold aria-hidden /> : <PiFileArrowUpBold aria-hidden />}
          {reader.reading ? content.reading : content.readAi}
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="h-11"
          disabled={reader.reading || !ready || !input}
          aria-describedby={`${id}-local-hint`}
          onClick={() => input && reader.read(input, { local: true }, onFilled)}
        >
          <PiWifiSlashBold aria-hidden />
          {content.readLocal}
        </Button>
      </div>
      <p id={`${id}-local-hint`} className="max-w-xl text-xs leading-relaxed text-muted-foreground">
        {content.localHint}
      </p>
      {reader.ocr && (
        <p className="text-sm font-bold" aria-live="polite">
          {reader.ocr.phase === "loading" ? batch.offline.ocrLoading : batch.offline.ocrReading(Math.round(reader.ocr.progress * 100))}
        </p>
      )}
    </div>
  );
}

function FilledNote({ filled, language }: { filled: Filled; language: Language }) {
  const content = groupTaskContent[language].composer;
  const reasons = toolsContent[language].batch.offline.reasons;
  if (filled.via === "error") {
    return (
      <p role="alert" className="rounded-sm border-2 border-overload p-3 text-sm font-bold text-overload">
        {filled.message}
      </p>
    );
  }
  const { draft } = filled;
  const notes = [...draft.notes, ...(draft.dueDate ? [] : [content.missingDate])];
  return (
    <div aria-live="polite" className="grid gap-2 rounded-sm border-2 border-foreground bg-paper p-3 text-sm">
      <p className="font-semibold">
        {filled.via === "assistant"
          ? content.filledAi(modelLabel(filled.model))
          : filled.reason
            ? content.fellBack(filled.reason === "quota" || filled.reason === "rate_limited" ? reasons[filled.reason] : reasons.other)
            : content.filledLocal}
      </p>
      {draft.difficultyReason && <p className="text-muted-foreground">{content.why(draft.difficultyReason)}</p>}
      {notes.length > 0 && (
        <>
          <p className="text-muted-foreground">{content.checkNotes}</p>
          <ul className="list-disc pl-5 text-muted-foreground">
            {notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

/** Title, deadline, difficulty and notes: the fields create and edit share. */
function TaskFields({
  prefix,
  today,
  values,
  onChange,
  minDue,
}: {
  prefix: string;
  today: IsoDate;
  values: Pick<FormValues, "title" | "description" | "dueDate" | "difficulty">;
  onChange: (patch: Partial<FormValues>) => void;
  minDue: IsoDate;
}) {
  const content = groupTaskContent[useLanguage()].create;
  return (
    <>
      <div className="grid gap-1.5">
        <label htmlFor={`${prefix}-title`} className="text-sm font-bold">
          {content.name}
        </label>
        <Input
          id={`${prefix}-title`}
          value={values.title}
          maxLength={groupTaskLimits.titleMaxLength}
          required
          placeholder={content.namePlaceholder}
          onChange={(event) => onChange({ title: event.target.value })}
        />
      </div>
      <div className="grid gap-1.5">
        <label htmlFor={`${prefix}-due`} className="text-sm font-bold">
          {content.due}
        </label>
        <Input
          id={`${prefix}-due`}
          type="date"
          value={values.dueDate}
          min={minDue}
          max={addDays(today, 365)}
          required
          onChange={(event) => onChange({ dueDate: event.target.value })}
        />
      </div>
      <DifficultyField name="difficulty" idPrefix={`${prefix}-difficulty`} value={values.difficulty} onChange={(difficulty) => onChange({ difficulty })} />
      <div className="grid gap-1.5">
        <label htmlFor={`${prefix}-description`} className="text-sm font-bold">
          {content.description}
        </label>
        <textarea
          id={`${prefix}-description`}
          value={values.description}
          maxLength={groupTaskLimits.descriptionMaxLength}
          rows={3}
          placeholder={content.descriptionPlaceholder}
          onChange={(event) => onChange({ description: event.target.value })}
          className={`${fieldClass} py-2`}
        />
      </div>
    </>
  );
}

function CreateForm({
  groupId,
  today,
  initial,
  language,
  onSaved,
}: {
  groupId: string;
  today: IsoDate;
  initial: FormValues;
  language: Language;
  onSaved: () => void;
}) {
  const content = groupTaskContent[language].create;
  const [values, setValues] = useState<FormValues>(initial);
  const [nextKey, setNextKey] = useState(initial.parts.length);
  const [problem, setProblem] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const prefix = useId();
  const errorId = `${prefix}-error`;

  const totalMinutes = values.parts.reduce((sum, part) => {
    const value = Number(part.hours);
    return sum + (Number.isFinite(value) && value > 0 ? Math.max(30, Math.round((value * 60) / 30) * 30) : 0);
  }, 0);

  function change(patch: Partial<FormValues>) {
    setValues((current) => ({ ...current, ...patch }));
    setProblem(null);
  }

  function updatePart(key: number, patch: Partial<DraftPart>) {
    change({ parts: values.parts.map((part) => (part.key === key ? { ...part, ...patch } : part)) });
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const input = {
      groupId,
      title: values.title,
      description: values.description,
      dueDate: values.dueDate,
      difficulty: values.difficulty,
      parts: values.parts.map((part) => ({ title: part.title, hours: Number(part.hours) })),
    };
    const parsed = groupTaskInputSchema.safeParse(input);
    if (!parsed.success) {
      const partsIssue = parsed.error.issues.some((issue) => issue.path.length === 1 && issue.path[0] === "parts");
      return setProblem(socialError(language, partsIssue ? "parts_count" : "invalid_input"));
    }
    startTransition(async () => {
      const result = await createGroupTask(input);
      if (!result.ok) return setProblem(socialError(language, result.code));
      toast.success(content.created);
      onSaved();
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-4" noValidate aria-describedby={problem ? errorId : undefined}>
      <TaskFields prefix={prefix} today={today} values={values} onChange={change} minDue={today} />
      <fieldset className="grid gap-3">
        <legend className="text-sm font-bold">{content.partsTitle}</legend>
        <p className="-mt-1 text-sm text-muted-foreground">{content.partsHint}</p>
        {values.parts.map((part, index) => (
          <div key={part.key} className="grid grid-cols-[minmax(0,1fr)_6rem_auto] items-end gap-2">
            <div className="grid gap-1">
              <label htmlFor={`${prefix}-part-${part.key}`} className="text-xs font-bold">
                {content.partName(index + 1)}
              </label>
              <Input
                id={`${prefix}-part-${part.key}`}
                value={part.title}
                maxLength={groupTaskLimits.titleMaxLength}
                placeholder={content.partPlaceholder}
                onChange={(event) => updatePart(part.key, { title: event.target.value })}
              />
            </div>
            <div className="grid gap-1">
              <label htmlFor={`${prefix}-hours-${part.key}`} className="text-xs font-bold">
                {content.partHours}
              </label>
              <Input
                id={`${prefix}-hours-${part.key}`}
                type="number"
                min={groupTaskLimits.minHours}
                max={groupTaskLimits.maxHours}
                step={0.5}
                value={part.hours}
                onChange={(event) => updatePart(part.key, { hours: event.target.value })}
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-11"
              aria-label={content.removePart(index + 1)}
              disabled={values.parts.length === 1}
              onClick={() => change({ parts: values.parts.filter((item) => item.key !== part.key) })}
            >
              <PiXBold aria-hidden />
            </Button>
          </div>
        ))}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-11"
            disabled={values.parts.length >= groupTaskLimits.maxParts}
            onClick={() => {
              change({ parts: [...values.parts, { key: nextKey, title: "", hours: "2" }] });
              setNextKey((key) => key + 1);
            }}
          >
            <PiPlusBold aria-hidden />
            {content.addPart}
          </Button>
          <span className="text-sm font-bold tabular-nums">{content.total(formatHours(totalMinutes, language))}</span>
        </div>
      </fieldset>

      {problem && (
        <p id={errorId} role="alert" className="text-sm font-bold text-overload">
          {problem}
        </p>
      )}
      <Button type="submit" className="min-h-11" disabled={pending}>
        {content.submit}
      </Button>
    </form>
  );
}

/**
 * "Ubah tugas" (creator or owner): title, deadline, difficulty and notes.
 * Held parts keep their copy in each holder's planner until the holder
 * chooses to bring it in line.
 */
export function EditGroupTaskSheet({ task, today }: { task: GroupTask; today: IsoDate }) {
  const language = useLanguage();
  const content = groupTaskContent[language];
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState({ title: task.title, description: task.description, dueDate: task.dueDate, difficulty: task.difficulty });
  const [problem, setProblem] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const prefix = useId();
  const held = task.parts.filter((part) => part.status === "claimed").length;

  function openSheet(next: boolean) {
    setOpen(next);
    if (next) {
      setValues({ title: task.title, description: task.description, dueDate: task.dueDate, difficulty: task.difficulty });
      setProblem(null);
    }
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const parsed = groupTaskEditSchema.safeParse(values);
    if (!parsed.success) return setProblem(socialError(language, "invalid_input"));
    startTransition(async () => {
      const result = await updateGroupTask({ taskId: task.id, ...parsed.data });
      if (!result.ok) return setProblem(socialError(language, result.code));
      toast.success(content.edit.saved);
      setOpen(false);
    });
  }

  return (
    <Sheet open={open} onOpenChange={openSheet}>
      <SheetTrigger asChild>
        <Button type="button" variant="ghost" size="sm" className="min-h-11">
          <PiPencilSimpleBold aria-hidden />
          {content.edit.open}
        </Button>
      </SheetTrigger>
      <SheetContent className="overflow-y-auto sm:max-w-lg">
        <SheetHeader className="pr-14">
          <SheetTitle className="sheet-title">{content.edit.title}</SheetTitle>
          <SheetDescription>{content.edit.intro}</SheetDescription>
        </SheetHeader>
        <form onSubmit={submit} className="grid gap-4 px-4 pb-8" noValidate>
          {/* An unchanged past deadline may stay; a moved one starts today at the earliest. */}
          <TaskFields
            prefix={prefix}
            today={today}
            values={values}
            onChange={(patch) => {
              setValues((current) => ({ ...current, ...patch }));
              setProblem(null);
            }}
            minDue={task.dueDate < today ? task.dueDate : today}
          />
          {held > 0 && <p className="rounded-sm border-2 border-dashed border-input p-3 text-sm">{content.edit.heldNote(held)}</p>}
          {problem && (
            <p role="alert" className="text-sm font-bold text-overload">
              {problem}
            </p>
          )}
          <Button type="submit" className="min-h-11" disabled={pending}>
            {content.edit.save}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
