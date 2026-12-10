"use client";

import { useRef, useState, useTransition } from "react";
import { PiPencilSimpleBold, PiTrashBold } from "react-icons/pi";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { gsap, useGSAP } from "@/lib/gsap";
import {
  entranceDistance,
  motionDuration,
  motionEase,
  motionQuery,
  motionStagger,
} from "@/lib/motion";
import { useLanguage, type Language } from "@/lib/preferences";
import { cn } from "@/lib/utils";
import { deleteDeadline, restoreDeadline } from "../actions";
import { formatDate, formatHours, plannerContent, relativeDue } from "../content";
import { daysBetween } from "../domain/dates";
import { remainingMinutes } from "../domain/schedule";
import type { PlannerSnapshot } from "../server/queries";
import type { StoredDeadline } from "../server/repository";
import DeadlineForm from "./DeadlineForm";
import { DemoTape } from "./PlanSide";
import { CellRow, DueFlag, EmptyNote, PageHeading, minutesToCells } from "./primitives";

type Filter = "active" | "done";

export default function DeadlinesView({ snapshot }: { snapshot: PlannerSnapshot }) {
  const language = useLanguage();
  const content = plannerContent[language];
  const [filter, setFilter] = useState<Filter>("active");
  const [editing, setEditing] = useState<StoredDeadline | null>(null);

  const active = snapshot.deadlines.filter((deadline) => remainingMinutes(deadline) > 0);
  const done = snapshot.deadlines.filter((deadline) => remainingMinutes(deadline) === 0);
  const shown = filter === "active" ? active : done;
  const empty = filter === "active" ? content.deadlines.emptyActive : content.deadlines.emptyDone;

  return (
    <div className="app-page">
      {snapshot.account.isDemo && <DemoTape language={language} />}
      <PageHeading
        lead={content.deadlines.title}
        emphasis={content.deadlines.emphasis}
        intro={content.deadlines.intro}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <section className="paper-sheet" data-focus aria-labelledby="new-deadline-title">
          <h2 id="new-deadline-title" className="sheet-title mb-4">
            {content.form.createTitle}
          </h2>
          <DeadlineForm today={snapshot.today} withAssistant />
        </section>

        <section className="paper-plain" aria-labelledby="deadline-list-title">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="deadline-list-title" className="sheet-title">
              {content.nav.deadlines}
            </h2>
            <div role="group" aria-label={content.deadlines.filters.label} className="flex gap-1.5">
              <FilterButton
                pressed={filter === "active"}
                onClick={() => setFilter("active")}
                label={`${content.deadlines.filters.active} (${active.length})`}
              />
              <FilterButton
                pressed={filter === "done"}
                onClick={() => setFilter("done")}
                label={`${content.deadlines.filters.done} (${done.length})`}
              />
            </div>
          </div>

          <div className="mt-3">
            {shown.length === 0 ? (
              <EmptyNote title={empty.title} body={empty.body} />
            ) : (
              <DeadlineLedger
                key={filter}
                deadlines={shown}
                today={snapshot.today}
                language={language}
                onEdit={setEditing}
              />
            )}
          </div>
        </section>
      </div>

      <Sheet open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <SheetContent closeLabel={content.form.close} className="overflow-y-auto">
          <SheetHeader className="pr-14">
            <SheetTitle className="sheet-title">{content.form.editTitle}</SheetTitle>
            <SheetDescription>{editing?.title}</SheetDescription>
          </SheetHeader>
          <div className="px-4 pb-8">
            {editing && (
              <DeadlineForm
                key={`${editing.id}-${editing.version}`}
                today={snapshot.today}
                deadline={editing}
                onSaved={() => setEditing(null)}
                onCancel={() => setEditing(null)}
              />
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function FilterButton({
  pressed,
  onClick,
  label,
}: {
  pressed: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "min-h-11 rounded-sm border-2 px-3 text-sm font-bold",
        pressed
          ? "border-foreground bg-foreground text-background"
          : "border-transparent hover:border-foreground",
      )}
    >
      {label}
    </button>
  );
}

/** Rows enter from the start of the column, like entries written into a ledger. */
function DeadlineLedger({
  deadlines,
  today,
  language,
  onEdit,
}: {
  deadlines: StoredDeadline[];
  today: string;
  language: Language;
  onEdit: (deadline: StoredDeadline) => void;
}) {
  const rootRef = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        gsap.from("[data-row]", {
          x: -entranceDistance.near,
          autoAlpha: 0,
          duration: motionDuration.settle,
          ease: motionEase.settle,
          stagger: motionStagger.base,
        });
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <ul ref={rootRef} className="ledger">
      {deadlines.map((deadline) => (
        <DeadlineRow
          key={deadline.id}
          deadline={deadline}
          today={today}
          language={language}
          onEdit={() => onEdit(deadline)}
        />
      ))}
    </ul>
  );
}

function DeadlineRow({
  deadline,
  today,
  language,
  onEdit,
}: {
  deadline: StoredDeadline;
  today: string;
  language: Language;
  onEdit: () => void;
}) {
  const content = plannerContent[language];
  const [pending, startTransition] = useTransition();
  const remaining = remainingMinutes(deadline);
  const finished = remaining === 0;
  const daysLeft = daysBetween(today, deadline.dueDate);

  function remove() {
    startTransition(async () => {
      const result = await deleteDeadline({ id: deadline.id });
      if (!result.ok || !result.data) {
        toast.error(content.errors[result.ok ? "save_failed" : result.code] ?? content.errors.save_failed);
        return;
      }
      const snapshot = result.data;
      toast.success(content.deadlines.removed(deadline.title), {
        action: {
          label: content.today.undo,
          onClick: async () => {
            const restored = await restoreDeadline(snapshot);
            if (restored.ok) toast.success(content.deadlines.restored);
            else toast.error(content.errors[restored.code] ?? content.errors.save_failed);
          },
        },
      });
    });
  }

  return (
    <li data-row className={cn("ledger-row sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center", pending && "opacity-50")}>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-bold wrap-break-word">{deadline.title}</p>
          {finished ? (
            <span className="status-chip" data-status="comfortable">
              {content.deadlines.finishedLabel}
            </span>
          ) : (
            <DueFlag label={relativeDue(deadline.dueDate, today, language)} urgent={daysLeft <= 2} />
          )}
        </div>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {formatDate(deadline.dueDate, language, "long")}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          <CellRow
            size={10}
            cells={[
              { state: "done", count: minutesToCells(deadline.completedMinutes) },
              { state: "empty", count: minutesToCells(remaining) },
            ]}
          />
          <span className="text-xs font-semibold tabular-nums">
            {content.deadlines.progress(
              formatHours(deadline.completedMinutes, language),
              formatHours(deadline.estimatedMinutes, language),
            )}
          </span>
        </div>
      </div>
      <div className="flex gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-11"
          aria-label={content.deadlines.edit(deadline.title)}
          onClick={onEdit}
          disabled={pending}
        >
          <PiPencilSimpleBold aria-hidden className="size-5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-11"
          aria-label={content.deadlines.remove(deadline.title)}
          onClick={remove}
          disabled={pending}
        >
          <PiTrashBold aria-hidden className="size-5" />
        </Button>
      </div>
    </li>
  );
}
