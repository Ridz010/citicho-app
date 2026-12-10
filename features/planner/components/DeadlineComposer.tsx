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
import { assistantContent } from "@/features/assistant/content";
import { useLanguage } from "@/lib/preferences";
import { cn } from "@/lib/utils";
import { plannerContent } from "../content";
import { defaultTimeZone, todayIn } from "../domain/dates";
import DeadlineForm from "./DeadlineForm";

const ComposerContext = createContext<{ open: () => void } | null>(null);

/**
 * Owns the "new deadline" sheet so any screen (sidebar, empty states) can
 * open it without its own copy of the form.
 */
export function DeadlineComposerProvider({ children }: { children: ReactNode }) {
  const language = useLanguage();
  const content = plannerContent[language];
  const [isOpen, setIsOpen] = useState(false);
  const [today, setToday] = useState("");

  const open = useCallback(() => {
    // Read the clock when the sheet opens, not during render.
    setToday(todayIn(defaultTimeZone));
    setIsOpen(true);
  }, []);
  const value = useMemo(() => ({ open }), [open]);

  return (
    <ComposerContext value={value}>
      {children}
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent closeLabel={content.form.close} className="overflow-y-auto">
          <SheetHeader className="pr-14">
            <SheetTitle className="sheet-title">{content.form.createTitle}</SheetTitle>
            <SheetDescription>{assistantContent[language].quickAdd.hint}</SheetDescription>
          </SheetHeader>
          <div className="px-4 pb-8">
            {today && (
              <DeadlineForm
                today={today}
                withAssistant
                onSaved={() => setIsOpen(false)}
                onCancel={() => setIsOpen(false)}
              />
            )}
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
}: {
  label?: string;
  className?: string;
  variant?: "secondary" | "default" | "outline";
}) {
  const { open } = useDeadlineComposer();
  const content = plannerContent[useLanguage()];
  return (
    <Button
      type="button"
      variant={variant}
      size="lg"
      className={cn("h-11", className)}
      onClick={open}
    >
      <PiPlusBold aria-hidden />
      {label ?? content.nav.addDeadline}
    </Button>
  );
}
