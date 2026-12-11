"use client";

import {
  createContext,
  use,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { IconType } from "react-icons";
import { PiChatTextBold, PiFilesBold, PiPencilSimpleLineBold, PiPlusBold } from "react-icons/pi";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import BatchComposer from "@/features/assistant/components/BatchComposer";
import { toolsContent } from "@/features/assistant/tools-content";
import { useLanguage } from "@/lib/preferences";
import { cn } from "@/lib/utils";
import { plannerContent } from "../content";
import { defaultTimeZone, todayIn } from "../domain/dates";
import DeadlineForm from "./DeadlineForm";

/**
 * Three ways in, each named after the situation it fits. Testers mixed up the
 * old "one task" and "several tasks or a file" modes: they typed a file name
 * into the title, or a whole sentence into it. Each way now says when to use
 * it, and the steps inside are numbered.
 */
export type ComposerMode = "manual" | "sentence" | "file";

/** Each way has its own icon colour, so the three cards are told apart at a glance. */
const modes: { value: ComposerMode; icon: IconType; tone: string }[] = [
  { value: "manual", icon: PiPencilSimpleLineBold, tone: "bg-accent text-accent-foreground" },
  { value: "sentence", icon: PiChatTextBold, tone: "bg-comfortable text-comfortable-foreground" },
  { value: "file", icon: PiFilesBold, tone: "bg-surface text-foreground" },
];

const modeStorageKey = "citicho-composer-mode";

function rememberedMode(): ComposerMode | null {
  try {
    const stored = window.localStorage.getItem(modeStorageKey);
    return modes.some((mode) => mode.value === stored) ? (stored as ComposerMode) : null;
  } catch {
    return null;
  }
}

const ComposerContext = createContext<{ open: (mode?: ComposerMode) => void } | null>(null);

/**
 * Owns the "new deadline" sheet so any screen (sidebar, empty states) can
 * open it without its own copy of the form.
 */
export function DeadlineComposerProvider({ children }: { children: ReactNode }) {
  const language = useLanguage();
  const content = plannerContent[language];
  const tools = toolsContent[language].composer;
  const [isOpen, setIsOpen] = useState(false);
  const [today, setToday] = useState("");
  // Null until the person picks a way; after that the sheet reopens on their last choice.
  const [mode, setMode] = useState<ComposerMode | null>(null);

  const open = useCallback((nextMode?: ComposerMode) => {
    // Read the clock when the sheet opens, not during render.
    setToday(todayIn(defaultTimeZone));
    setMode(nextMode ?? rememberedMode());
    setIsOpen(true);
  }, []);
  const value = useMemo(() => ({ open }), [open]);

  function choose(next: ComposerMode) {
    setMode(next);
    try {
      window.localStorage.setItem(modeStorageKey, next);
    } catch {
      // Private mode: the choice simply is not remembered.
    }
  }

  return (
    <ComposerContext value={value}>
      {children}
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent
          closeLabel={content.form.close}
          className={cn("overflow-y-auto", mode === "file" && "sm:max-w-2xl")}
        >
          <SheetHeader className="pr-14">
            <SheetTitle className="sheet-title">{content.form.createTitle}</SheetTitle>
            <SheetDescription>{tools.intro}</SheetDescription>
          </SheetHeader>
          <div className="grid gap-6 px-4 pb-8">
            {/* A radio group, so arrow keys move between the three ways. */}
            <fieldset className="grid gap-2">
              <legend className="mb-2 text-sm font-extrabold">{tools.question}</legend>
              <div className="grid gap-2">
                {modes.map(({ value: option, icon: Icon, tone }) => (
                  <label
                    key={option}
                    data-checked={mode === option ? "" : undefined}
                    className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-start gap-3 rounded-sm border-2 border-input bg-surface px-3.5 py-3 transition-[border-color,box-shadow,translate] duration-150 hover:border-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring data-checked:border-foreground data-checked:bg-paper data-checked:shadow-[3px_3px_0_var(--foreground)] motion-safe:data-checked:-translate-px motion-reduce:transition-none"
                  >
                    <input
                      type="radio"
                      name="composer-mode"
                      value={option}
                      checked={mode === option}
                      onChange={() => choose(option)}
                      className="sr-only"
                    />
                    <Icon aria-hidden className={`size-9 rounded-full border-2 border-foreground p-[0.45rem] ${tone}`} />
                    <span className="grid gap-0.5">
                      <span className="text-[0.9375rem] font-extrabold">{tools.choices[option].title}</span>
                      <span className="text-[0.8125rem] leading-[1.45] text-muted-foreground">
                        {tools.choices[option].body}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            {!mode && (
              <p className="rounded-sm border-2 border-dashed border-input p-4 text-sm text-muted-foreground">
                {tools.pickFirst}
              </p>
            )}
            {today && mode === "manual" && (
              <DeadlineForm
                key="manual"
                today={today}
                onSaved={() => setIsOpen(false)}
                onCancel={() => setIsOpen(false)}
              />
            )}
            {today && mode === "sentence" && (
              <DeadlineForm
                key="sentence"
                today={today}
                withAssistant
                onSaved={() => setIsOpen(false)}
                onCancel={() => setIsOpen(false)}
              />
            )}
            {today && mode === "file" && <BatchComposer today={today} onSaved={() => setIsOpen(false)} />}
          </div>
        </SheetContent>
      </Sheet>
    </ComposerContext>
  );
}

export function useDeadlineComposer() {
  const context = use(ComposerContext);
  if (!context) throw new Error("useDeadlineComposer needs DeadlineComposerProvider");
  return context;
}

export function AddDeadlineButton({
  label,
  className,
  variant = "secondary",
  mode,
}: {
  label?: string;
  className?: string;
  variant?: "secondary" | "default" | "outline";
  mode?: ComposerMode;
}) {
  const { open } = useDeadlineComposer();
  const content = plannerContent[useLanguage()];
  return (
    <Button
      type="button"
      variant={variant}
      size="lg"
      className={cn("h-11", className)}
      onClick={() => open(mode)}
    >
      <PiPlusBold aria-hidden />
      {label ?? content.nav.addDeadline}
    </Button>
  );
}
