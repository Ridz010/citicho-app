"use client";

import {
  createContext,
  use,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { PiPlusBold } from "react-icons/pi";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import BatchComposer from "@/features/assistant/components/BatchComposer";
import { assistantContent } from "@/features/assistant/content";
import { toolsContent } from "@/features/assistant/tools-content";
import { useLanguage } from "@/lib/preferences";
import { cn } from "@/lib/utils";
import { plannerContent } from "../content";
import { defaultTimeZone, todayIn } from "../domain/dates";
import DeadlineForm from "./DeadlineForm";

type ComposerMode = "single" | "batch";

const ComposerContext = createContext<{ open: (mode?: ComposerMode) => void } | null>(null);

/**
 * Owns the "new deadline" sheet so any screen (sidebar, empty states) can
 * open it without its own copy of the form.
 */
export function DeadlineComposerProvider({ children }: { children: ReactNode }) {
  const language = useLanguage();
  const content = plannerContent[language];
  const [isOpen, setIsOpen] = useState(false);
  const [today, setToday] = useState("");
  const [mode, setMode] = useState<ComposerMode>("single");
  const tools = toolsContent[language].composer;

  const open = useCallback((nextMode: ComposerMode = "single") => {
    // Read the clock when the sheet opens, not during render.
    setToday(todayIn(defaultTimeZone));
    setMode(nextMode);
    setIsOpen(true);
  }, []);
  const value = useMemo(() => ({ open }), [open]);

  return (
    <ComposerContext value={value}>
      {children}
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent
          closeLabel={content.form.close}
          className={cn("overflow-y-auto", mode === "batch" && "sm:max-w-2xl")}
        >
          <SheetHeader className="pr-14">
            <SheetTitle className="sheet-title">{content.form.createTitle}</SheetTitle>
            <SheetDescription>
              {mode === "single"
                ? assistantContent[language].quickAdd.hint
                : toolsContent[language].batch.intro}
            </SheetDescription>
          </SheetHeader>
          <div className="grid gap-6 px-4 pb-8">
            {/* Two ways in; a radio group so arrow keys switch between them. */}
            <fieldset className="mode-switch">
              <legend className="sr-only">{tools.label}</legend>
              {(["single", "batch"] as const).map((value) => (
                <label key={value} data-checked={mode === value ? "" : undefined}>
                  <input
                    type="radio"
                    name="composer-mode"
                    value={value}
                    checked={mode === value}
                    onChange={() => setMode(value)}
                    className="sr-only"
                  />
                  {tools[value]}
                </label>
              ))}
            </fieldset>
            {today && mode === "single" && (
              <DeadlineForm
                today={today}
                withAssistant
                onSaved={() => setIsOpen(false)}
                onCancel={() => setIsOpen(false)}
              />
            )}
            {today && mode === "batch" && <BatchComposer today={today} onSaved={() => setIsOpen(false)} />}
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
  mode = "single",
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
