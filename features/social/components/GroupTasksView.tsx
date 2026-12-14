"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { PiArrowsClockwiseBold, PiCheckBold, PiPencilSimpleBold, PiPlusBold, PiTrashBold, PiXBold } from "react-icons/pi";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDayMonth, formatHours } from "@/features/planner/content";
import { taskContent as plannerTaskContent } from "@/features/planner/task-content";
import { useLanguage, type Language } from "@/lib/preferences";
import { taskRoute } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { socialContent, socialError } from "../content";
import {
  groupTaskLimits,
  memberShares,
  partActions,
  partInputSchema,
  partOutOfSync,
  taskProgress,
  type GroupTask,
  type GroupTaskPart,
} from "../domain/group-tasks";
import type { GroupSnapshot } from "../server/queries";
import { addTaskPart, claimTaskPart, releaseTaskPart, removeGroupTask, removeTaskPart, syncMyTaskPart, updateTaskPart } from "../task-actions";
import { groupTaskContent } from "../task-content";
import { EmptyNote } from "@/features/planner/components/primitives";
import { CreateGroupTaskSheet, EditGroupTaskSheet } from "./GroupTaskComposer";
import { FriendAvatar } from "./illustrations";

/** Shown when the group tasks migration has not been run yet. */
export function TasksUnavailable() {
  const note = groupTaskContent[useLanguage()].unavailable;
  return <EmptyNote title={note.title} body={note.body} />;
}

type People = Map<string, { name: string; index: number; isMe: boolean }>;

function peopleOf(snapshot: GroupSnapshot, language: Language): People {
  const you = socialContent[language].you;
  return new Map(
    snapshot.members.map((member, index) => [
      member.userId,
      { name: member.isMe ? `${member.displayName} (${you})` : member.displayName, index, isMe: member.isMe },
    ]),
  );
}

/**
 * Tugas Kelompok: shared tasks split into parts. Taking a part is the only
 * way one reaches a planner, and it is always the taker's own planner.
 */
export default function GroupTasksView({ snapshot, tasks }: { snapshot: GroupSnapshot; tasks: GroupTask[] }) {
  const language = useLanguage();
  const content = groupTaskContent[language];
  const people = peopleOf(snapshot, language);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <section className="grid gap-4" aria-labelledby="tasks-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="grid gap-1">
            <h2 id="tasks-title" className="sheet-title">
              {content.title}
            </h2>
            <p className="sheet-intro max-w-prose">{content.intro}</p>
          </div>
          <CreateGroupTaskSheet groupId={snapshot.group.id} today={snapshot.today} memberCount={snapshot.members.length} />
        </div>
        {tasks.length === 0 ? (
          <div className="paper-sheet" data-focus>
            <p className="font-bold">{content.empty.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{content.empty.body}</p>
          </div>
        ) : (
          <ul className="grid gap-4">
            {tasks.map((task) => (
              <li key={task.id}>
                <TaskCard task={task} snapshot={snapshot} people={people} language={language} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid gap-6">
        <Shares tasks={tasks} snapshot={snapshot} people={people} language={language} />
        <section className="paper-plain" aria-labelledby="tasks-rules-title">
          <h2 id="tasks-rules-title" className="sheet-title">
            {content.rules.title}
          </h2>
          <ul className="mt-2 grid list-disc gap-1.5 pl-5 text-sm">
            {content.rules.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function TaskCard({ task, snapshot, people, language }: { task: GroupTask; snapshot: GroupSnapshot; people: People; language: Language }) {
  const content = groupTaskContent[language];
  const progress = taskProgress(task);
  const overdue = task.dueDate < snapshot.today && !progress.finished;
  const isCreator = task.createdBy === snapshot.me.userId;
  const canManage = isCreator || snapshot.isOwner;
  const [pending, startTransition] = useTransition();
  const creator = task.createdBy ? people.get(task.createdBy)?.name : null;

  function remove() {
    if (!window.confirm(`${content.actions.deleteTitle(task.title)}\n\n${content.actions.deleteBody}`)) return;
    startTransition(async () => {
      const result = await removeGroupTask({ taskId: task.id });
      if (result.ok) toast.success(content.actions.deleted);
      else toast.error(socialError(language, result.code));
    });
  }

  return (
    <article className={cn("paper-sheet grid gap-3", progress.finished && "opacity-80")} aria-label={task.title}>
      <header className="grid gap-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="font-heading text-xl leading-tight">{task.title}</h3>
          {progress.finished ? (
            <span className="status-chip" data-status="comfortable">
              <PiCheckBold aria-hidden /> {content.finished}
            </span>
          ) : (
            <span className="status-chip" data-status={overdue ? "overload" : undefined}>
              {overdue ? content.overdue : content.due(formatDayMonth(task.dueDate, language))}
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          {plannerTaskContent[language].difficulty.short(plannerTaskContent[language].difficulty.levels[task.difficulty])}
          {creator ? ` · ${content.createdBy(creator)}` : ""}
        </p>
        {task.description && <p className="whitespace-pre-line text-sm">{task.description}</p>}
      </header>

      <div className="grid gap-1.5">
        <div
          className="h-3 overflow-hidden rounded-full border-2 border-foreground bg-surface"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress.percent}
          aria-label={content.progress(progress.percent, progress.done, progress.parts)}
        >
          <div className="h-full bg-foreground transition-[width]" style={{ width: `${progress.percent}%` }} />
        </div>
        <p className="text-xs font-semibold text-muted-foreground">
          {content.progress(progress.percent, progress.done, progress.parts)} · {formatHours(progress.estimatedMinutes, language)}
        </p>
      </div>

      <ul className="ledger">
        {task.parts.map((part) => (
          <PartRow
            key={part.id}
            part={part}
            task={task}
            snapshot={snapshot}
            people={people}
            language={language}
            overdue={task.dueDate < snapshot.today}
            isCreator={isCreator}
          />
        ))}
      </ul>

      {canManage && (
        <footer className="flex flex-wrap items-start justify-between gap-2">
          {task.parts.length < groupTaskLimits.maxParts && !progress.finished ? <AddPart taskId={task.id} language={language} /> : <span />}
          <span className="flex flex-wrap gap-2">
            <EditGroupTaskSheet task={task} today={snapshot.today} />
            <Button type="button" variant="ghost" size="sm" className="min-h-11 text-overload" disabled={pending} onClick={remove}>
              <PiTrashBold aria-hidden />
              {content.actions.deleteTask}
            </Button>
          </span>
        </footer>
      )}
    </article>
  );
}

type Confirming = "claim" | "release" | "unassign" | "edit" | null;

function PartRow({
  part,
  task,
  snapshot,
  people,
  language,
  overdue,
  isCreator,
}: {
  part: GroupTaskPart;
  task: GroupTask;
  snapshot: GroupSnapshot;
  people: People;
  language: Language;
  overdue: boolean;
  isCreator: boolean;
}) {
  const content = groupTaskContent[language];
  const router = useRouter();
  const [confirming, setConfirming] = useState<Confirming>(null);
  const [pending, startTransition] = useTransition();
  const holder = part.assigneeId ? people.get(part.assigneeId) : undefined;
  const can = partActions(part, {
    meId: snapshot.me.userId,
    isOwner: snapshot.isOwner,
    isCreator,
    overdue,
    partCount: task.parts.length,
  });

  function claim() {
    startTransition(async () => {
      const result = await claimTaskPart({ partId: part.id, language });
      if (!result.ok) return void toast.error(socialError(language, result.code));
      setConfirming(null);
      const deadlineId = result.data?.deadlineId;
      toast.success(content.actions.claimed, deadlineId
        ? { action: { label: content.actions.openPersonal, onClick: () => router.push(taskRoute(deadlineId)) } }
        : undefined);
    });
  }

  function release(deletePersonal: boolean, message: string) {
    startTransition(async () => {
      const result = await releaseTaskPart({ partId: part.id, deletePersonal });
      if (!result.ok) return void toast.error(socialError(language, result.code));
      setConfirming(null);
      toast.success(message);
    });
  }

  const drift = partOutOfSync(part, task);

  function sync() {
    startTransition(async () => {
      const result = await syncMyTaskPart({ partId: part.id });
      if (result.ok) toast.success(content.sync.done);
      else toast.error(socialError(language, result.code));
    });
  }

  function remove() {
    startTransition(async () => {
      const result = await removeTaskPart({ partId: part.id });
      if (result.ok) toast.success(content.actions.removedPart);
      else toast.error(socialError(language, result.code));
    });
  }

  return (
    <li className="ledger-row grid gap-2">
      <div className="flex flex-wrap items-center gap-3">
        {holder ? (
          <FriendAvatar name={holder.name} index={holder.index} me={holder.isMe} done={part.status === "done"} size="sm" />
        ) : (
          <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-dashed border-input" />
        )}
        <span className="grid min-w-0 flex-1">
          <span className="font-bold">{part.title}</span>
          <span className="text-xs text-muted-foreground">
            {formatHours(part.estimatedMinutes, language)}
            {holder ? ` · ${content.holder(holder.name)}` : part.assigneeId ? ` · ${socialContent[language].someone}` : ""}
            {part.status === "claimed" &&
              ` · ${content.partProgress(formatHours(part.completedMinutes, language), formatHours(part.estimatedMinutes, language))}`}
          </span>
        </span>
        <span className="status-chip" data-status={part.status === "done" ? "comfortable" : part.status === "claimed" ? "busy" : undefined}>
          {content.status[part.status]}
        </span>
      </div>

      {(drift.due || drift.title) && part.personal && (
        <div className="ml-11 grid gap-2 rounded-sm border-2 border-dashed border-foreground p-3 text-sm" role="status">
          <p>{drift.due ? content.sync.due(formatDayMonth(task.dueDate, language), formatDayMonth(part.personal.dueDate, language)) : content.sync.title}</p>
          {!overdue && (
            <Button type="button" size="sm" variant="outline" className="min-h-11 justify-self-start" disabled={pending} onClick={sync}>
              <PiArrowsClockwiseBold aria-hidden />
              {content.sync.action}
            </Button>
          )}
        </div>
      )}

      {confirming === null && (can.claim || can.release || can.unassign || can.remove || can.edit || can.openPersonal) && (
        <div className="flex flex-wrap gap-2 pl-11">
          {can.claim && (
            <Button type="button" size="sm" variant="secondary" className="min-h-11" onClick={() => setConfirming("claim")}>
              <PiPlusBold aria-hidden />
              {content.actions.claim}
            </Button>
          )}
          {can.openPersonal && part.deadlineId && (
            <Button asChild size="sm" variant="outline" className="min-h-11">
              <Link href={taskRoute(part.deadlineId)}>{content.actions.openPersonal}</Link>
            </Button>
          )}
          {can.release && (
            <Button type="button" size="sm" variant="ghost" className="min-h-11" onClick={() => setConfirming("release")}>
              {content.actions.release}
            </Button>
          )}
          {can.unassign && (
            <Button type="button" size="sm" variant="ghost" className="min-h-11" onClick={() => setConfirming("unassign")}>
              {content.actions.unassign}
            </Button>
          )}
          {can.edit && (
            <Button type="button" size="sm" variant="ghost" className="min-h-11" aria-label={content.edit.partEdit(part.title)} onClick={() => setConfirming("edit")}>
              <PiPencilSimpleBold aria-hidden />
              {content.edit.partButton}
            </Button>
          )}
          {can.remove && (
            <Button type="button" size="sm" variant="ghost" className="min-h-11 text-overload" disabled={pending} onClick={remove}>
              <PiXBold aria-hidden />
              {content.actions.removePart}
            </Button>
          )}
        </div>
      )}

      {confirming && (
        <div className="ml-11 grid gap-2 rounded-sm border-2 border-foreground bg-surface p-3">
          {confirming === "claim" && (
            <>
              <p className="font-bold">{content.actions.claimTitle(part.title)}</p>
              <p className="text-sm">{content.actions.claimBody(formatHours(part.estimatedMinutes, language), formatDayMonth(task.dueDate, language))}</p>
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" className="min-h-11" disabled={pending} onClick={claim}>
                  {content.actions.claimConfirm}
                </Button>
                <Button type="button" size="sm" variant="ghost" className="min-h-11" onClick={() => setConfirming(null)}>
                  {content.actions.cancel}
                </Button>
              </div>
            </>
          )}
          {confirming === "release" && (
            <>
              <p className="font-bold">{content.actions.releaseTitle(part.title)}</p>
              <p className="text-sm">{content.actions.releaseBody}</p>
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" variant="outline" className="min-h-11" disabled={pending} onClick={() => release(false, content.actions.released)}>
                  {content.actions.releaseKeep}
                </Button>
                <Button type="button" size="sm" variant="ghost" className="min-h-11 text-overload" disabled={pending} onClick={() => release(true, content.actions.released)}>
                  {content.actions.releaseDelete}
                </Button>
                <Button type="button" size="sm" variant="ghost" className="min-h-11" onClick={() => setConfirming(null)}>
                  {content.actions.cancel}
                </Button>
              </div>
            </>
          )}
          {confirming === "edit" && <EditPart part={part} language={language} onDone={() => setConfirming(null)} />}
          {confirming === "unassign" && (
            <>
              <p className="font-bold">{content.actions.unassignTitle(holder?.name ?? socialContent[language].someone)}</p>
              <p className="text-sm">{content.actions.unassignBody}</p>
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" variant="outline" className="min-h-11" disabled={pending} onClick={() => release(false, content.actions.unassigned)}>
                  {content.actions.unassign}
                </Button>
                <Button type="button" size="sm" variant="ghost" className="min-h-11" onClick={() => setConfirming(null)}>
                  {content.actions.cancel}
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </li>
  );
}

function AddPart({ taskId, language }: { taskId: string; language: Language }) {
  const content = groupTaskContent[language];
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [hours, setHours] = useState("2");
  const [pending, startTransition] = useTransition();
  const titleId = useId();
  const hoursId = useId();

  if (!open) {
    return (
      <Button type="button" size="sm" variant="outline" className="min-h-11" onClick={() => setOpen(true)}>
        <PiPlusBold aria-hidden />
        {content.actions.addPart}
      </Button>
    );
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const parsed = partInputSchema.safeParse({ title, hours });
    if (!parsed.success) return void toast.error(socialError(language, "invalid_input"));
    startTransition(async () => {
      const result = await addTaskPart({ taskId, title: parsed.data.title, hours: parsed.data.hours });
      if (!result.ok) return void toast.error(socialError(language, result.code));
      toast.success(content.actions.addedPart);
      setTitle("");
      setOpen(false);
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
      <div className="grid gap-1">
        <label htmlFor={titleId} className="text-xs font-bold">
          {content.create.partLabel}
        </label>
        <Input id={titleId} value={title} maxLength={groupTaskLimits.titleMaxLength} required onChange={(event) => setTitle(event.target.value)} className="min-h-11 w-56" />
      </div>
      <div className="grid gap-1">
        <label htmlFor={hoursId} className="text-xs font-bold">
          {content.create.partHours}
        </label>
        <Input id={hoursId} type="number" min={0.5} max={100} step={0.5} value={hours} onChange={(event) => setHours(event.target.value)} className="min-h-11 w-24" />
      </div>
      <Button type="submit" size="sm" className="min-h-11" disabled={pending}>
        {content.actions.addPartSave}
      </Button>
      <Button type="button" size="sm" variant="ghost" className="min-h-11" onClick={() => setOpen(false)}>
        {content.actions.cancel}
      </Button>
    </form>
  );
}

function Shares({ tasks, snapshot, people, language }: { tasks: GroupTask[]; snapshot: GroupSnapshot; people: People; language: Language }) {
  const content = groupTaskContent[language].shares;
  const shares = memberShares(tasks, snapshot.members.map((member) => member.userId));
  const most = Math.max(...shares.map((share) => share.heldMinutes), 1);

  return (
    <section className="paper-plain" aria-labelledby="tasks-shares-title">
      <h2 id="tasks-shares-title" className="sheet-title">
        {content.title}
      </h2>
      <p className="sheet-intro">{content.intro}</p>
      <ul className="mt-3 grid gap-3">
        {shares.map((share) => {
          const person = people.get(share.userId);
          if (!person) return null;
          return (
            <li key={share.userId} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
              <FriendAvatar name={person.name} index={person.index} me={person.isMe} size="sm" />
              <span className="grid gap-1">
                <span className="flex flex-wrap justify-between gap-2 text-sm">
                  <span className="truncate font-bold">{person.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {share.parts
                      ? `${content.held(formatHours(share.heldMinutes, language), share.parts)} · ${content.done(formatHours(share.doneMinutes, language))}`
                      : content.none}
                  </span>
                </span>
                <span className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
                  <span className="block h-full bg-foreground" style={{ width: `${(share.heldMinutes / most) * 100}%` }} />
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Renames or resizes a part nobody holds yet. */
function EditPart({ part, language, onDone }: { part: GroupTaskPart; language: Language; onDone: () => void }) {
  const content = groupTaskContent[language];
  const [title, setTitle] = useState(part.title);
  const [hours, setHours] = useState(String(part.estimatedMinutes / 60));
  const [pending, startTransition] = useTransition();
  const titleId = useId();
  const hoursId = useId();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const parsed = partInputSchema.safeParse({ title, hours });
    if (!parsed.success) return void toast.error(socialError(language, "invalid_input"));
    startTransition(async () => {
      const result = await updateTaskPart({ partId: part.id, title: parsed.data.title, hours: parsed.data.hours });
      if (!result.ok) return void toast.error(socialError(language, result.code));
      toast.success(content.edit.partSaved);
      onDone();
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap items-end gap-2" aria-label={content.edit.partEdit(part.title)}>
      <div className="grid gap-1">
        <label htmlFor={titleId} className="text-xs font-bold">
          {content.create.partLabel}
        </label>
        <Input id={titleId} value={title} maxLength={groupTaskLimits.titleMaxLength} required onChange={(event) => setTitle(event.target.value)} className="min-h-11 w-56" />
      </div>
      <div className="grid gap-1">
        <label htmlFor={hoursId} className="text-xs font-bold">
          {content.create.partHours}
        </label>
        <Input id={hoursId} type="number" min={0.5} max={100} step={0.5} value={hours} onChange={(event) => setHours(event.target.value)} className="min-h-11 w-24" />
      </div>
      <Button type="submit" size="sm" className="min-h-11" disabled={pending}>
        {content.edit.partSave}
      </Button>
      <Button type="button" size="sm" variant="ghost" className="min-h-11" onClick={onDone}>
        {content.actions.cancel}
      </Button>
    </form>
  );
}
