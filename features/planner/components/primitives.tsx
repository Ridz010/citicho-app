import type { CSSProperties, ReactNode } from "react";
import { MarkerStroke } from "@/components/ui/InkMarks";
import type { WorkloadStatus } from "@/lib/workload";
import { slotMinutes } from "../domain/schedule";

export function PageHeading({
  lead,
  emphasis,
  intro,
  children,
}: {
  lead: string;
  emphasis: string;
  intro?: string;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="app-heading">
          {lead}{" "}
          <span className="app-heading-emphasis">
            {emphasis}
            <MarkerStroke className="app-marker" />
          </span>
        </h1>
        {intro && <p className="app-intro">{intro}</p>}
      </div>
      {children}
    </header>
  );
}

export type CellState = "planned" | "done" | "empty" | "over" | WorkloadStatus;

/**
 * Minutes drawn as 30-minute cells. Decorative: the same amount is always
 * written out as text next to it for screen readers.
 */
export function CellRow({
  cells,
  size,
  className,
}: {
  cells: { state: CellState; count: number }[];
  size?: number;
  className?: string;
}) {
  const style = size ? ({ "--cell-size": `${size}px` } as CSSProperties) : undefined;
  return (
    <span className={`cell-row ${className ?? ""}`} style={style} aria-hidden>
      {cells.flatMap(({ state, count }) =>
        Array.from({ length: count }, (_, index) => (
          <span key={`${state}-${index}`} className="cell" data-state={state} data-cell />
        )),
      )}
    </span>
  );
}

export function minutesToCells(minutes: number) {
  return Math.max(0, Math.round(minutes / slotMinutes));
}

export function StatusChip({
  status,
  label,
}: {
  status: WorkloadStatus | null;
  label: string;
}) {
  return (
    <span className="status-chip" data-status={status ?? undefined}>
      {label}
    </span>
  );
}

export function EmptyNote({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children?: ReactNode;
}) {
  return (
    <div className="empty-note">
      <h3>{title}</h3>
      <p>{body}</p>
      {children}
    </div>
  );
}

export function DueFlag({ label, urgent }: { label: string; urgent?: boolean }) {
  return (
    <span className="due-flag" data-urgent={urgent ? "" : undefined}>
      {label}
    </span>
  );
}

export function SkeletonBlock({ className }: { className: string }) {
  return <span className={`skeleton-cell ${className}`} aria-hidden />;
}

/** "1 · Tulis kalimatnya": a numbered heading for one step inside a form. */
/** A task title that opens its focus page: underlined only on hover or focus. */
export const taskTitleLinkClass =
  "underline decoration-transparent decoration-2 underline-offset-3 transition-[text-decoration-color] duration-150 hover:decoration-current focus-visible:decoration-current motion-reduce:transition-none";

export function StepHeading({
  n,
  label,
  children,
  id,
}: {
  n: number;
  /** Read before the heading by screen readers, e.g. "Langkah 1". */
  label: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <h3 id={id} className="flex items-center gap-2.5 text-[0.9375rem] font-extrabold">
      <span
        aria-hidden
        className="inline-grid size-7 flex-none place-items-center rounded-full border-2 border-foreground bg-secondary text-[0.8125rem] font-extrabold text-secondary-foreground"
      >
        {n}
      </span>
      <span className="sr-only">{label}: </span>
      {children}
    </h3>
  );
}
