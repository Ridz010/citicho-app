"use client";

import { createContext, use, useRef, useState, useSyncExternalStore, useTransition, type DragEvent } from "react";
import {
  PiArrowCounterClockwiseBold,
  PiMapTrifoldBold,
  PiCheckBold,
  PiPencilSimpleBold,
  PiPlayBold,
  PiTrashBold,
} from "react-icons/pi";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { toolsContent } from "@/features/assistant/tools-content";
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
import { deleteDeadline, restoreDeadline, setTaskStatus } from "../actions";
import { formatDate, formatHours, plannerContent, relativeDue } from "../content";
import { daysBetween } from "../domain/dates";
import { compareTasks, taskStatuses, type TaskStatus } from "../domain/tasks";
import type { PlannerSnapshot } from "../server/queries";
import type { StoredDeadline } from "../server/repository";
import { taskContent } from "../task-content";
import { AddDeadlineButton } from "./DeadlineComposer";
import DeadlineForm from "./DeadlineForm";
import { DemoTape } from "./PlanSide";
import { NextStepLine, RoadmapPanel } from "./Roadmap";
import { DifficultyMeter, PriorityTag } from "./TaskMarks";
import { CellRow, DueFlag, EmptyNote, PageHeading, minutesToCells } from "./primitives";

type View = "board" | "list";

/** Cards read their roadmap and open the roadmap sheet through this. */
const RoadmapContext = createContext<{ steps: PlannerSnapshot["steps"]; open: (id: string) => void }>({
  steps: {},
  open: () => {},
});

function RoadmapButton({ task, language }: { task: StoredDeadline; language: Language }) {
  const { steps, open } = use(RoadmapContext);
  const count = steps[task.id]?.length ?? 0;
  return (
    <Button type="button" variant="outline" size="sm" className="h-11" onClick={() => open(task.id)}>
      <PiMapTrifoldBold aria-hidden />
      {toolsContent[language].roadmap.open}
      {count > 0 && <span className="tabular-nums">({count})</span>}
    </Button>
  );
}

function TaskNextStep({ task, language }: { task: StoredDeadline; language: Language }) {
  const { steps } = use(RoadmapContext);
  return <NextStepLine steps={steps[task.id]} language={language} />;
}

const viewStorageKey = "citicho-task-view";
const viewChangeEvent = "citicho-task-view-change";

/** The chosen view survives reloads; the server always renders the board. */
function useStoredView(): [View, (next: View) => void] {
  const view = useSyncExternalStore(
    (onChange) => {
      window.addEventListener(viewChangeEvent, onChange);
      window.addEventListener("storage", onChange);
      return () => {
        window.removeEventListener(viewChangeEvent, onChange);
        window.removeEventListener("storage", onChange);
      };
    },
    (): View => (window.localStorage.getItem(viewStorageKey) === "list" ? "list" : "board"),
    (): View => "board",
  );
  const choose = (next: View) => {
    window.localStorage.setItem(viewStorageKey, next);
    window.dispatchEvent(new Event(viewChangeEvent));
  };
  return [view, choose];
}

/** Done cards show the latest first; open cards follow the plan's order. */
function sortColumn(status: TaskStatus, tasks: StoredDeadline[]) {
  if (status !== "done") return [...tasks].sort(compareTasks);
  return [...tasks].sort((a, b) => (b.completedAt ?? "").localeCompare(a.completedAt ?? ""));
}

/** A task whose hours are all worked counts as done even before it is moved. */
function columnOf(task: StoredDeadline): TaskStatus {
  return task.completedMinutes >= task.estimatedMinutes ? "done" : task.status;
}

export default function DeadlinesView({ snapshot }: { snapshot: PlannerSnapshot }) {
  const language = useLanguage();
  const content = plannerContent[language];
  const tasks = taskContent[language];
  const [view, chooseView] = useStoredView();
  const [editing, setEditing] = useState<StoredDeadline | null>(null);
  const [roadmapId, setRoadmapId] = useState<string | null>(null);
  // Read from the snapshot each render, so a new roadmap shows up after the refresh.
  const roadmapTask = snapshot.deadlines.find((task) => task.id === roadmapId) ?? null;

  const byColumn = Object.fromEntries(
    taskStatuses.map((status) => [
      status,
      sortColumn(
        status,
        snapshot.deadlines.filter((task) => columnOf(task) === status),
      ),
    ]),
  ) as Record<TaskStatus, StoredDeadline[]>;

  return (
    <RoadmapContext value={{ steps: snapshot.steps, open: setRoadmapId }}>
    <div className="app-page">
      {snapshot.account.isDemo && <DemoTape language={language} />}
      <PageHeading lead={tasks.board.title} emphasis={tasks.board.emphasis} intro={tasks.board.intro}>
        <AddDeadlineButton label={tasks.board.add} />
      </PageHeading>

      <div role="group" aria-label={tasks.views.label} className="flex gap-1.5">
        {(["board", "list"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={view === option}
            onClick={() => chooseView(option)}
            className={cn(
              "min-h-11 rounded-sm border-2 px-4 text-sm font-bold",
              view === option
                ? "border-foreground bg-foreground text-background"
                : "border-transparent hover:border-foreground",
            )}
          >
            {tasks.views[option]}
          </button>
        ))}
      </div>

      {snapshot.deadlines.length === 0 ? (
        <EmptyNote title={content.today.emptyNoDeadlines.title} body={content.today.emptyNoDeadlines.body}>
          <AddDeadlineButton label={content.today.emptyNoDeadlines.action} />
        </EmptyNote>
      ) : view === "board" ? (
        <Board columns={byColumn} today={snapshot.today} language={language} onEdit={setEditing} />
      ) : (
        <TaskList
          tasks={[...byColumn.todo, ...byColumn.doing].sort(compareTasks).concat(byColumn.done)}
          today={snapshot.today}
          language={language}
          onEdit={setEditing}
        />
      )}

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

      <Sheet open={roadmapTask !== null} onOpenChange={(open) => !open && setRoadmapId(null)}>
        <SheetContent closeLabel={content.form.close} className="overflow-y-auto">
          <SheetHeader className="pr-14">
            <SheetTitle className="sheet-title">{toolsContent[language].roadmap.title}</SheetTitle>
            <SheetDescription>{roadmapTask?.title}</SheetDescription>
          </SheetHeader>
          <div className="px-4 pb-8">
            {roadmapTask && (
              <RoadmapPanel
                key={roadmapTask.id}
                task={roadmapTask}
                steps={snapshot.steps[roadmapTask.id] ?? []}
                language={language}
              />
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
    </RoadmapContext>
  );
}

// ---------------------------------------------------------------------------
// Moving cards
// ---------------------------------------------------------------------------

function useMoveTask(task: StoredDeadline, language: Language) {
  const content = plannerContent[language];
  const tasks = taskContent[language];
  const [pending, startTransition] = useTransition();

  function move(status: TaskStatus) {
    startTransition(async () => {
      const result = await setTaskStatus({ deadlineId: task.id, status });
      if (!result.ok || !result.data) {
        toast.error(content.errors[result.ok ? "save_failed" : result.code] ?? content.errors.save_failed);
        return;
      }
      const previous = result.data.previous;
      if (previous === status) return;
      toast.success(tasks.move.moved(task.title, tasks.columns[status].title), {
        action: {
          label: content.today.undo,
          onClick: async () => {
            const undone = await setTaskStatus({ deadlineId: task.id, status: previous });
            if (!undone.ok) toast.error(content.errors[undone.code] ?? content.errors.save_failed);
          },
        },
      });
    });
  }

  return { move, pending };
}

function useRemoveTask(task: StoredDeadline, language: Language) {
  const content = plannerContent[language];
  const [pending, startTransition] = useTransition();

  function remove() {
    startTransition(async () => {
      const result = await deleteDeadline({ id: task.id });
      if (!result.ok || !result.data) {
        toast.error(content.errors[result.ok ? "save_failed" : result.code] ?? content.errors.save_failed);
        return;
      }
      const removed = result.data;
      toast.success(content.deadlines.removed(task.title), {
        action: {
          label: content.today.undo,
          onClick: async () => {
            const restored = await restoreDeadline(removed);
            if (restored.ok) toast.success(content.deadlines.restored);
            else toast.error(content.errors[restored.code] ?? content.errors.save_failed);
          },
        },
      });
    });
  }

  return { remove, pending };
}

// ---------------------------------------------------------------------------
// Board
// ---------------------------------------------------------------------------

const dragType = "application/x-citicho-task";

function Board({
  columns,
  today,
  language,
  onEdit,
}: {
  columns: Record<TaskStatus, StoredDeadline[]>;
  today: string;
  language: Language;
  onEdit: (task: StoredDeadline) => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  // Cards are dealt into their columns once, left to right, like index cards
  // laid on a desk. Later changes swap cards in place without replaying it.
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(motionQuery.full, () => {
        gsap.from("[data-card]", {
          y: entranceDistance.near,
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
    <div ref={rootRef} className="board">
      {taskStatuses.map((status) => (
        <BoardColumn
          key={status}
          status={status}
          tasks={columns[status]}
          today={today}
          language={language}
          onEdit={onEdit}
        />
      ))}
    </div>
  );
}

function BoardColumn({
  status,
  tasks: columnTasks,
  today,
  language,
  onEdit,
}: {
  status: TaskStatus;
  tasks: StoredDeadline[];
  today: string;
  language: Language;
  onEdit: (task: StoredDeadline) => void;
}) {
  const tasks = taskContent[language];
  const content = plannerContent[language];
  const [dropTarget, setDropTarget] = useState(false);
  const [, startTransition] = useTransition();
  const titleId = `column-${status}`;

  function onDrop(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    setDropTarget(false);
    let dragged: { id: string; title: string };
    try {
      dragged = JSON.parse(event.dataTransfer.getData(dragType));
    } catch {
      return;
    }
    if (columnTasks.some((task) => task.id === dragged.id)) return;
    startTransition(async () => {
      const result = await setTaskStatus({ deadlineId: dragged.id, status });
      if (!result.ok) toast.error(content.errors[result.code] ?? content.errors.save_failed);
      else toast.success(tasks.move.moved(dragged.title, tasks.columns[status].title));
    });
  }

  return (
    <section
      className="board-column"
      aria-labelledby={titleId}
      data-drop-target={dropTarget ? "" : undefined}
      onDragOver={(event) => {
        if (!event.dataTransfer.types.includes(dragType)) return;
        event.preventDefault();
        setDropTarget(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDropTarget(false);
      }}
      onDrop={onDrop}
    >
      <header className="flex items-baseline justify-between gap-2">
        <h2 id={titleId} className="sheet-title">
          {tasks.columns[status].title}
        </h2>
        <span className="text-sm font-bold tabular-nums">{columnTasks.length}</span>
      </header>
      <p className="-mt-2 text-xs text-muted-foreground">
        {dropTarget ? tasks.move.dropHere : tasks.columns[status].hint}
      </p>
      {columnTasks.length === 0 ? (
        <p className="rounded-sm border-2 border-dashed border-input p-3 text-sm text-muted-foreground">
          {tasks.columns[status].empty}
        </p>
      ) : (
        <ul className="grid gap-3">
          {columnTasks.map((task, index) => (
            <TaskCard
              key={task.id}
              task={task}
              column={status}
              first={index === 0 && status !== "done"}
              today={today}
              language={language}
              onEdit={() => onEdit(task)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

function TaskCard({
  task,
  column,
  first,
  today,
  language,
  onEdit,
}: {
  task: StoredDeadline;
  column: TaskStatus;
  first: boolean;
  today: string;
  language: Language;
  onEdit: () => void;
}) {
  const content = plannerContent[language];
  const tasks = taskContent[language];
  const { move, pending: moving } = useMoveTask(task, language);
  const { remove, pending: removing } = useRemoveTask(task, language);
  const [dragging, setDragging] = useState(false);
  const pending = moving || removing;
  const remaining = Math.max(0, task.estimatedMinutes - task.completedMinutes);

  return (
    <li
      data-card
      className={cn("task-card", pending && "opacity-50")}
      data-first={first ? "" : undefined}
      data-dragging={dragging ? "" : undefined}
      aria-label={tasks.move.cardLabel(task.title)}
      draggable={!pending}
      onDragStart={(event) => {
        event.dataTransfer.setData(dragType, JSON.stringify({ id: task.id, title: task.title }));
        event.dataTransfer.effectAllowed = "move";
        setDragging(true);
      }}
      onDragEnd={() => setDragging(false)}
    >
      <div className="grid gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <p className="font-bold leading-snug wrap-break-word">{task.title}</p>
          {column !== "done" && (
            <DueFlag
              label={relativeDue(task.dueDate, today, language)}
              urgent={daysBetween(today, task.dueDate) <= 2}
            />
          )}
        </div>
        {task.description && (
          <p className="line-clamp-2 text-sm text-muted-foreground">{task.description}</p>
        )}
      </div>

      {column !== "done" && <PriorityTag task={task} today={today} />}
      {column !== "done" && <TaskNextStep task={task} language={language} />}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <DifficultyMeter value={task.difficulty} />
        <span className="inline-flex items-center gap-1.5">
          <CellRow
            size={8}
            cells={[
              { state: "done", count: minutesToCells(task.completedMinutes) },
              { state: "empty", count: column === "done" ? 0 : minutesToCells(remaining) },
            ]}
          />
          <span className="text-xs font-semibold tabular-nums">
            {content.deadlines.progress(
              formatHours(task.completedMinutes, language),
              formatHours(task.estimatedMinutes, language),
            )}
          </span>
        </span>
      </div>
      {column === "done" && remaining > 0 && (
        <p className="text-xs text-muted-foreground">{tasks.board.leftoverDone}</p>
      )}

      <div className="flex flex-wrap items-center gap-1.5 border-t-2 border-dashed border-input pt-2.5">
        {column === "todo" && (
          <Button type="button" variant="outline" size="sm" className="h-11" disabled={pending} onClick={() => move("doing")}>
            <PiPlayBold aria-hidden />
            {tasks.move.toDoing}
          </Button>
        )}
        {column !== "done" && (
          <Button type="button" variant="outline" size="sm" className="h-11" disabled={pending} onClick={() => move("done")}>
            <PiCheckBold aria-hidden />
            {tasks.move.toDone}
          </Button>
        )}
        {column !== "done" && <RoadmapButton task={task} language={language} />}
        {column === "done" && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-11"
            disabled={pending}
            onClick={() => move(task.completedMinutes > 0 ? "doing" : "todo")}
          >
            <PiArrowCounterClockwiseBold aria-hidden />
            {tasks.move.reopen}
          </Button>
        )}
        <span className="ml-auto flex">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-11"
            aria-label={content.deadlines.edit(task.title)}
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
            aria-label={content.deadlines.remove(task.title)}
            onClick={remove}
            disabled={pending}
          >
            <PiTrashBold aria-hidden className="size-5" />
          </Button>
        </span>
      </div>
    </li>
  );
}

// ---------------------------------------------------------------------------
// List
// ---------------------------------------------------------------------------

function TaskList({
  tasks: rows,
  today,
  language,
  onEdit,
}: {
  tasks: StoredDeadline[];
  today: string;
  language: Language;
  onEdit: (task: StoredDeadline) => void;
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
    <ul ref={rootRef} className="ledger paper-plain">
      {rows.map((task) => (
        <TaskRow key={task.id} task={task} today={today} language={language} onEdit={() => onEdit(task)} />
      ))}
    </ul>
  );
}

function TaskRow({
  task,
  today,
  language,
  onEdit,
}: {
  task: StoredDeadline;
  today: string;
  language: Language;
  onEdit: () => void;
}) {
  const content = plannerContent[language];
  const tasks = taskContent[language];
  const column = columnOf(task);
  const { move, pending: moving } = useMoveTask(task, language);
  const { remove, pending: removing } = useRemoveTask(task, language);
  const pending = moving || removing;
  const remaining = Math.max(0, task.estimatedMinutes - task.completedMinutes);

  return (
    <li data-row className={cn("ledger-row sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center", pending && "opacity-50")}>
      <div className="grid min-w-0 gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-bold wrap-break-word">{task.title}</p>
          <span className="status-chip" data-status={column === "done" ? "comfortable" : undefined}>
            {tasks.columns[column].title}
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          {formatDate(task.dueDate, language, "long")}
          {column !== "done" && ` · ${relativeDue(task.dueDate, today, language)}`}
        </p>
        {column !== "done" && <PriorityTag task={task} today={today} />}
        {column !== "done" && <TaskNextStep task={task} language={language} />}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <DifficultyMeter value={task.difficulty} />
          <CellRow
            size={8}
            cells={[
              { state: "done", count: minutesToCells(task.completedMinutes) },
              { state: "empty", count: column === "done" ? 0 : minutesToCells(remaining) },
            ]}
          />
          <span className="text-xs font-semibold tabular-nums">
            {content.deadlines.progress(
              formatHours(task.completedMinutes, language),
              formatHours(task.estimatedMinutes, language),
            )}
          </span>
        </div>
      </div>
      <div className="flex flex-wrap gap-1">
        {column === "done" ? (
          <Button type="button" variant="outline" size="sm" className="h-11" disabled={pending} onClick={() => move(task.completedMinutes > 0 ? "doing" : "todo")}>
            <PiArrowCounterClockwiseBold aria-hidden />
            {tasks.move.reopen}
          </Button>
        ) : (
          <Button type="button" variant="outline" size="sm" className="h-11" disabled={pending} onClick={() => move("done")}>
            <PiCheckBold aria-hidden />
            {tasks.move.toDone}
          </Button>
        )}
        {column !== "done" && <RoadmapButton task={task} language={language} />}
        <Button type="button" variant="ghost" size="icon" className="size-11" aria-label={content.deadlines.edit(task.title)} onClick={onEdit} disabled={pending}>
          <PiPencilSimpleBold aria-hidden className="size-5" />
        </Button>
        <Button type="button" variant="ghost" size="icon" className="size-11" aria-label={content.deadlines.remove(task.title)} onClick={remove} disabled={pending}>
          <PiTrashBold aria-hidden className="size-5" />
        </Button>
      </div>
    </li>
  );
}
