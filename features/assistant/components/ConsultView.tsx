"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { PiPaperPlaneRightBold, PiTrashBold } from "react-icons/pi";
import { toast } from "sonner";
import { FormAlert } from "@/components/FormFields";
import { Button } from "@/components/ui/button";
import { AddDeadlineButton } from "@/features/planner/components/DeadlineComposer";
import { DemoTape } from "@/features/planner/components/PlanSide";
import { EmptyNote, PageHeading } from "@/features/planner/components/primitives";
import { plannerContent } from "@/features/planner/content";
import { useLanguage } from "@/lib/preferences";
import { clearConsultation, sendConsultMessage } from "../actions";
import { consultLimits } from "../consult";
import { assistantContent, modelLabel } from "../content";
import type { ConsultMessage } from "../server/messages";
import { toolsContent } from "../tools-content";

interface Turn {
  key: string;
  role: "user" | "assistant";
  content: string;
}

/**
 * The consultation: questions about the person's own plan, answered from
 * their tasks, workload score and focus-session habits. Saved turns come
 * from the server; new ones are appended as they arrive.
 */
export default function ConsultView({
  messages,
  isDemo,
  hasTasks,
}: {
  messages: ConsultMessage[];
  isDemo: boolean;
  hasTasks: boolean;
}) {
  const language = useLanguage();
  const content = toolsContent[language].consult;
  const errors: Record<string, string> = {
    ...assistantContent[language].errors,
    ...toolsContent[language].errors,
    too_long: content.tooLong,
  };
  const id = useId();
  const [turns, setTurns] = useState<Turn[]>(() =>
    messages.map((message) => ({ key: `saved-${message.id}`, role: message.role, content: message.content })),
  );
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [model, setModel] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [clearing, startClearing] = useTransition();
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [turns.length, pending]);

  function send(question: string) {
    const message = question.trim();
    if (message.length < 2 || pending) return;
    setError(null);
    startTransition(async () => {
      const result = await sendConsultMessage({ message, language });
      if (!result.ok) {
        setError(errors[result.code] ?? errors.upstream);
        return;
      }
      setModel(result.model);
      setText("");
      setTurns((current) => [
        ...current,
        { key: `new-${current.length}-q`, role: "user", content: message },
        { key: `new-${current.length}-a`, role: "assistant", content: result.data.reply },
      ]);
    });
  }

  function clear() {
    startClearing(async () => {
      const result = await clearConsultation();
      if (!result.ok) {
        toast.error(plannerContent[language].errors.save_failed);
        return;
      }
      setTurns([]);
      setModel(null);
      toast.success(content.cleared);
    });
  }

  return (
    <div className="app-page">
      {isDemo && <DemoTape language={language} />}
      <PageHeading lead={content.title} emphasis={content.emphasis} intro={content.intro} />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section className="paper-sheet grid gap-5" data-focus aria-labelledby={`${id}-log`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id={`${id}-log`} className="sheet-title">
              {content.coach}
            </h2>
            {turns.length > 0 && (
              <Button type="button" variant="ghost" className="h-11" disabled={clearing || pending} onClick={clear}>
                <PiTrashBold aria-hidden />
                {content.clear}
              </Button>
            )}
          </div>

          {!hasTasks ? (
            <EmptyNote
              title={plannerContent[language].today.emptyNoDeadlines.title}
              body={plannerContent[language].today.emptyNoDeadlines.body}
            >
              <AddDeadlineButton />
            </EmptyNote>
          ) : turns.length === 0 ? (
            <p className="text-sm text-muted-foreground">{content.empty}</p>
          ) : (
            <ol className="chat-log" aria-live="polite">
              {turns.map((turn) => (
                <li key={turn.key} className="chat-turn" data-role={turn.role}>
                  <span className="text-xs font-extrabold text-muted-foreground">
                    {turn.role === "user" ? content.you : content.coach}
                  </span>
                  <span className="text-sm leading-relaxed">{turn.content}</span>
                </li>
              ))}
            </ol>
          )}
          {pending && (
            <p className="text-sm font-semibold" role="status">
              {content.sending}
            </p>
          )}
          <div ref={endRef} />

          {hasTasks && (
            <>
              {turns.length === 0 && (
                <ul className="flex flex-wrap gap-2" aria-label={content.label}>
                  {content.suggestions.map((suggestion) => (
                    <li key={suggestion}>
                      <Button
                        type="button"
                        variant="outline"
                        className="h-auto min-h-11 text-left whitespace-normal"
                        disabled={pending}
                        onClick={() => send(suggestion)}
                      >
                        {suggestion}
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
              <form
                className="grid gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  send(text);
                }}
              >
                <label htmlFor={`${id}-message`} className="text-sm font-bold">
                  {content.label}
                </label>
                <textarea
                  id={`${id}-message`}
                  rows={3}
                  value={text}
                  maxLength={consultLimits.messageMaxLength}
                  placeholder={content.placeholder}
                  className="min-h-20 w-full resize-y rounded-sm border-2 border-input bg-surface px-3 py-2 text-base placeholder:text-muted-foreground hover:border-foreground focus-visible:border-foreground md:text-sm"
                  onChange={(event) => setText(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                      event.preventDefault();
                      send(text);
                    }
                  }}
                />
                <div aria-live="polite">{error && <FormAlert>{error}</FormAlert>}</div>
                <div className="flex flex-wrap items-center gap-3">
                  <Button type="submit" size="lg" className="h-11" disabled={pending || text.trim().length < 2}>
                    <PiPaperPlaneRightBold aria-hidden />
                    {pending ? content.sending : content.send}
                  </Button>
                  <span className="text-xs tabular-nums text-muted-foreground" aria-hidden>
                    {text.length}/{consultLimits.messageMaxLength}
                  </span>
                </div>
                {model && <p className="text-xs text-muted-foreground">{content.source(modelLabel(model))}</p>}
              </form>
            </>
          )}
        </section>

        <aside className="paper-plain" aria-labelledby={`${id}-knows`}>
          <h2 id={`${id}-knows`} className="text-base font-extrabold">
            {content.knows}
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {content.knowsList.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
