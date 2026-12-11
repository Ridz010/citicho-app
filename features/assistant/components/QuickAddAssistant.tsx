"use client";

import { useId, useState, useTransition } from "react";
import { PiPencilLineBold } from "react-icons/pi";
import { Button } from "@/components/ui/button";
import type { IsoDate } from "@/features/planner/domain/dates";
import { useLanguage } from "@/lib/preferences";
import { draftDeadlineFromText } from "../actions";
import { assistantContent } from "../content";
import { assistantLimits, type DeadlineDraft } from "../domain";
import { draftTasksLocally } from "../local-drafts";
import { fallbackCodes } from "./useTaskReader";

/**
 * One sentence in, a filled-in deadline form out. The draft goes back to
 * the parent form; the person still reviews and saves it. When the
 * assistant is out (quota, outage) the sentence is read by local rules.
 */
export default function QuickAddAssistant({
  today,
  onDraft,
  labelHidden = false,
}: {
  today: IsoDate;
  onDraft: (draft: DeadlineDraft) => void;
  /** When a step heading above already says what to write. */
  labelHidden?: boolean;
}) {
  const language = useLanguage();
  const content = assistantContent[language];
  const id = useId();
  const [text, setText] = useState("");
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<
    { kind: "error"; message: string } | { kind: "filled"; notes: string[]; local: boolean } | null
  >(null);

  function fill(draft: DeadlineDraft, local: boolean) {
    const notes = [...draft.notes];
    if (!draft.dueDate) notes.push(content.quickAdd.missingDate);
    if (draft.estimatedHours === null) notes.push(content.quickAdd.missingHours);
    setFeedback({ kind: "filled", notes, local });
    onDraft(draft);
  }

  function submit() {
    startTransition(async () => {
      const result = await draftDeadlineFromText({ text, language });
      if (result.ok) return fill(result.data, false);
      const local = fallbackCodes.has(result.code) ? draftTasksLocally(text, { today, language })[0] : undefined;
      if (local) return fill({ ...local, notes: [] }, true);
      setFeedback({ kind: "error", message: content.errors[result.code] ?? content.errors.upstream });
    });
  }

  return (
    <div className="grid gap-2 rounded-md border-2 border-dashed border-input p-3">
      <label htmlFor={`${id}-text`} className={labelHidden ? "sr-only" : "flex items-center gap-2 text-sm font-bold"}>
        <PiPencilLineBold aria-hidden className="size-4 text-primary" />
        {content.quickAdd.label}
      </label>
      <textarea
        id={`${id}-text`}
        value={text}
        maxLength={assistantLimits.inputMaxLength}
        rows={2}
        placeholder={content.quickAdd.placeholder}
        aria-describedby={`${id}-hint`}
        className="min-h-16 w-full resize-y rounded-sm border-2 border-input bg-surface px-3 py-2 text-base placeholder:text-muted-foreground hover:border-foreground focus-visible:border-foreground md:text-sm"
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && !pending) {
            event.preventDefault();
            submit();
          }
        }}
      />
      <p id={`${id}-hint`} className="text-xs leading-relaxed text-muted-foreground">
        {content.quickAdd.hint}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="outline"
          className="h-11"
          disabled={pending || text.trim().length < 3}
          onClick={submit}
        >
          {pending ? content.quickAdd.pending : content.quickAdd.submit}
        </Button>
        <span className="text-xs tabular-nums text-muted-foreground" aria-hidden>
          {text.length}/{assistantLimits.inputMaxLength}
        </span>
      </div>
      <div aria-live="polite" className="text-sm">
        {feedback?.kind === "error" && (
          <p role="alert" className="font-semibold">
            {feedback.message}
          </p>
        )}
        {feedback?.kind === "filled" && (
          <div className="grid gap-1">
            <p className="font-semibold">{feedback.local ? content.quickAdd.filledLocally : content.quickAdd.filled}</p>
            {feedback.notes.length > 0 && (
              <>
                <p className="text-muted-foreground">{content.quickAdd.checkNotes}</p>
                <ul className="list-disc pl-5 text-muted-foreground">
                  {feedback.notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
