"use client";

import { useActionState, useId, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import QuickAddAssistant from "@/features/assistant/components/QuickAddAssistant";
import { toolsContent } from "@/features/assistant/tools-content";
import { FormAlert, TextField } from "@/components/FormFields";
import { idleState, type ActionState } from "@/lib/action-state";
import { useLanguage } from "@/lib/preferences";
import { createDeadline, updateDeadline } from "../actions";
import { plannerContent } from "../content";
import { addDays, type IsoDate } from "../domain/dates";
import { defaultDifficulty, type Difficulty } from "../domain/tasks";
import { deadlineLimits } from "../domain/validation";
import { taskContent } from "../task-content";
import { DifficultyField } from "./TaskMarks";
import { StepHeading } from "./primitives";

export interface EditableDeadline {
  id: string;
  version: number;
  title: string;
  dueDate: IsoDate;
  estimatedMinutes: number;
  difficulty: Difficulty;
  description: string;
}

/**
 * Create or edit a deadline. Inputs are controlled so the assistant can fill
 * them in and a failed save keeps what the person typed.
 */
export default function DeadlineForm({
  today,
  deadline,
  withAssistant = false,
  onSaved,
  onCancel,
}: {
  today: IsoDate;
  deadline?: EditableDeadline;
  withAssistant?: boolean;
  onSaved?: () => void;
  onCancel?: () => void;
}) {
  const language = useLanguage();
  const content = plannerContent[language];
  const tasks = taskContent[language];
  const ways = toolsContent[language].composer;
  const isEdit = Boolean(deadline);
  const [title, setTitle] = useState(deadline?.title ?? "");
  const [dueDate, setDueDate] = useState(deadline?.dueDate ?? "");
  const [hours, setHours] = useState(
    deadline ? String(deadline.estimatedMinutes / 60) : "",
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(deadline?.difficulty ?? defaultDifficulty);
  const [description, setDescription] = useState(deadline?.description ?? "");

  const [state, formAction, pending] = useActionState(
    async (previous: ActionState, formData: FormData): Promise<ActionState> => {
      const result = isEdit
        ? await updateDeadline(previous, formData)
        : await createDeadline(previous, formData);
      if (result.status === "success") {
        toast.success(isEdit ? content.form.updated : content.form.created);
        if (!isEdit) {
          setTitle("");
          setDueDate("");
          setHours("");
          setDifficulty(defaultDifficulty);
          setDescription("");
        }
        onSaved?.();
      }
      return result;
    },
    idleState,
  );

  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;
  const fieldError = (name: string) => {
    const code = fieldErrors?.[name];
    return code ? content.fieldErrors[code] : undefined;
  };
  // The add form can be open on the page and in the sheet at once: ids must differ.
  const prefix = `deadline-${useId()}`;
  // An overdue deadline may keep its old date while being edited.
  const minDate = deadline && deadline.dueDate < today ? deadline.dueDate : today;

  return (
    <form action={formAction} noValidate>
      <FieldGroup className="gap-5">
        {withAssistant && (
          <StepHeading n={1} label={ways.step(1)}>
            {ways.sentenceStep}
          </StepHeading>
        )}
        {withAssistant && (
          <QuickAddAssistant
            today={today}
            labelHidden
            onDraft={(draft) => {
              setTitle(draft.title);
              if (draft.dueDate) setDueDate(draft.dueDate);
              if (draft.estimatedHours !== null) setHours(String(draft.estimatedHours));
              if (draft.difficulty !== null) setDifficulty(draft.difficulty);
              if (draft.description) setDescription(draft.description);
            }}
          />
        )}
        {withAssistant && (
          <StepHeading n={2} label={ways.step(2)}>
            {ways.formStep}
          </StepHeading>
        )}
        {state.status === "error" && state.code !== "invalid_input" && (
          <FormAlert>{content.errors[state.code] ?? content.errors.save_failed}</FormAlert>
        )}
        {deadline && (
          <>
            <input type="hidden" name="id" value={deadline.id} />
            <input type="hidden" name="version" value={deadline.version} />
          </>
        )}
        <TextField
          id={`${prefix}-title`}
          name="title"
          label={content.form.title}
          placeholder={content.form.titlePlaceholder}
          maxLength={deadlineLimits.titleMaxLength}
          required
          hint={isEdit ? undefined : ways.titleHint}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          error={fieldError("title")}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            id={`${prefix}-due`}
            name="dueDate"
            type="date"
            label={content.form.dueDate}
            min={minDate}
            max={addDays(today, deadlineLimits.maxDaysAhead)}
            required
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
            error={fieldError("dueDate")}
          />
          <TextField
            id={`${prefix}-hours`}
            name="estimatedHours"
            type="number"
            inputMode="decimal"
            label={content.form.estimatedHours}
            min={deadlineLimits.minHours}
            max={deadlineLimits.maxHours}
            step={0.5}
            required
            hint={content.form.estimatedHint}
            value={hours}
            onChange={(event) => setHours(event.target.value)}
            error={fieldError("estimatedHours")}
          />
        </div>
        <DifficultyField
          name="difficulty"
          idPrefix={prefix}
          value={difficulty}
          onChange={setDifficulty}
        />
        <div className="grid gap-2">
          <label htmlFor={`${prefix}-description`} className="text-sm font-bold">
            {tasks.description.label}
          </label>
          <textarea
            id={`${prefix}-description`}
            name="description"
            rows={2}
            maxLength={deadlineLimits.descriptionMaxLength}
            placeholder={tasks.description.placeholder}
            aria-describedby={`${prefix}-description-hint`}
            aria-invalid={fieldError("description") ? true : undefined}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="min-h-16 w-full resize-y rounded-sm border-2 border-input bg-surface px-3 py-2 text-base placeholder:text-muted-foreground hover:border-foreground focus-visible:border-foreground md:text-sm"
          />
          <p id={`${prefix}-description-hint`} className="text-xs leading-relaxed text-muted-foreground">
            {fieldError("description") ?? tasks.description.hint}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button type="submit" size="lg" className="h-11" disabled={pending}>
            {pending
              ? content.form.saving
              : isEdit
                ? content.form.submitEdit
                : content.form.submitCreate}
          </Button>
          {onCancel && (
            <Button type="button" variant="ghost" size="lg" className="h-11" onClick={onCancel}>
              {content.form.cancel}
            </Button>
          )}
        </div>
      </FieldGroup>
    </form>
  );
}
