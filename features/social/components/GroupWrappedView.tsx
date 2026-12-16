"use client";

import { useEffect, useId, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { PiDownloadSimpleBold, PiShareNetworkBold, PiTrashBold } from "react-icons/pi";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { renderWrappedCard, type WrappedCard } from "@/features/planner/components/wrapped-image";
import { formatDayMonth, formatHours, plannerContent } from "@/features/planner/content";
import { addDays, type IsoDate } from "@/features/planner/domain/dates";
import { useLanguage, type Language } from "@/lib/preferences";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { createGroupWrapped, removeGroupWrapped } from "../actions";
import { socialContent, socialError } from "../content";
import { wrappedIsEmpty, type GroupWrappedData } from "../domain/group-wrapped";
import type { SavedWrapped } from "../server/queries";
import { socialUxContent } from "../ux-content";
import { BadgeSticker, FriendAvatar, TogetherDoodle } from "./illustrations";

type ImageState = { status: "loading" } | { status: "ready"; file: File; url: string } | { status: "failed" };

/**
 * Wrapped Bersama: pick a date range, save a snapshot built on the server
 * from real progress, then read it as a story and share it as an image.
 * Every member can create, view and share; the creator or an owner deletes.
 */
export default function GroupWrappedView({
  groupId,
  today,
  saved,
  meId,
  isOwner,
}: {
  groupId: string;
  today: IsoDate;
  saved: SavedWrapped[];
  meId: string;
  isOwner: boolean;
}) {
  const language = useLanguage();
  const content = socialContent[language].wrapped;
  const [from, setFrom] = useState<IsoDate>(addDays(today, -29));
  const [to, setTo] = useState<IsoDate>(today);
  const [selected, setSelected] = useState<string | null>(saved[0]?.id ?? null);
  const [pending, startTransition] = useTransition();
  // Set when the chosen range had no contribution: shown instead of a "0j 0m" story.
  const [emptyRange, setEmptyRange] = useState(false);
  const fromId = useId();
  const toId = useId();

  function create(event: React.FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      const result = await createGroupWrapped({ groupId, from, to });
      if (!result.ok && result.code === "nothing_to_wrap") return void setEmptyRange(true);
      if (!result.ok || !result.data) return void toast.error(socialError(language, result.ok ? "save_failed" : result.code));
      setEmptyRange(false);
      toast.success(content.created);
      setSelected(result.data.id);
    });
  }

  function remove(id: string) {
    startTransition(async () => {
      const result = await removeGroupWrapped({ id });
      if (result.ok) toast.success(content.removed);
      else toast.error(socialError(language, result.code));
    });
  }

  // A deleted or not-yet-loaded selection falls back to the newest snapshot.
  const current = saved.find((item) => item.id === selected) ?? saved[0] ?? null;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="grid gap-6">
        {emptyRange ? (
          <WrappedEmpty language={language} />
        ) : current && !wrappedIsEmpty(current.data) ? (
          <>
            <WrappedStory data={current.data} language={language} />
            <ShareImage key={current.id} data={current.data} language={language} />
          </>
        ) : current ? (
          // Saved before the 0-minute rule: kept, but never shown or shared as a recap.
          <WrappedEmpty language={language} hidden={current.data.hiddenMembers} note={socialUxContent[language].wrapped.oldEmpty} />
        ) : (
          <WrappedEmpty language={language} />
        )}
      </div>

      <div className="grid gap-6">
        <section className="paper-plain" aria-labelledby="wrapped-create-title">
          <h2 id="wrapped-create-title" className="sheet-title">
            {content.title}
          </h2>
          <p className="sheet-intro">{content.intro}</p>
          <form onSubmit={create} className="mt-3 grid gap-3">
            <div className="flex flex-wrap gap-2">
              {([
                ["week", 6],
                ["month", 29],
                ["quarter", 89],
              ] as const).map(([key, back]) => (
                <Button
                  aria-pressed={from === addDays(today, -back) && to === today}
                  key={key}
                  type="button"
                  size="sm"
                  variant={from === addDays(today, -back) && to === today ? "secondary" : "outline"}
                  className="min-h-11"
                  onClick={() => {
                    setFrom(addDays(today, -back));
                    setTo(today);
                    setEmptyRange(false);
                  }}
                >
                  {content.presets[key]}
                </Button>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <label htmlFor={fromId} className="text-sm font-bold">
                  {content.from}
                </label>
                <Input id={fromId} type="date" value={from} max={to} onChange={(event) => setFrom(event.target.value)} required />
              </div>
              <div className="grid gap-1.5">
                <label htmlFor={toId} className="text-sm font-bold">
                  {content.to}
                </label>
                <Input id={toId} type="date" value={to} min={from} max={today} onChange={(event) => setTo(event.target.value)} required />
              </div>
            </div>
            <Button type="submit" className="min-h-11 justify-self-start" disabled={pending}>
              {pending ? content.creating : content.create}
            </Button>
          </form>
        </section>

        <section className="paper-plain" aria-labelledby="wrapped-saved-title">
          <h2 id="wrapped-saved-title" className="sheet-title">
            {content.savedTitle}
          </h2>
          {saved.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">{content.savedEmpty}</p>
          ) : (
            <ul className="ledger mt-2">
              {saved.map((item) => (
                <li key={item.id} className="ledger-row grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelected(item.id)}
                    aria-pressed={item.id === selected}
                    className={cn("grid min-h-11 text-left", item.id === selected && "font-extrabold")}
                  >
                    <span className="text-sm">
                      {formatDayMonth(item.from, language)} – {formatDayMonth(item.to, language)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {content.by(item.createdBy?.displayName ?? socialContent[language].someone, formatDayMonth(item.createdAt.slice(0, 10), language))}
                    </span>
                  </button>
                  {(isOwner || item.createdBy?.id === meId) && (
                    <Button type="button" size="icon" variant="ghost" className="size-11" aria-label={content.remove} disabled={pending} onClick={() => remove(item.id)}>
                      <PiTrashBold aria-hidden />
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

/** No contribution yet: an invitation to start instead of an empty recap. */
function WrappedEmpty({ language, hidden = 0, note }: { language: Language; hidden?: number; note?: string }) {
  const copy = socialUxContent[language].wrapped;
  return (
    <section className="paper-sheet grid justify-items-center gap-3 py-6 text-center" data-focus aria-labelledby="wrapped-empty-title" role="status">
      <TogetherDoodle className="h-24 w-auto" />
      <h2 id="wrapped-empty-title" className="sheet-title">
        {copy.emptyTitle}
      </h2>
      {note && <p className="text-sm font-bold">{note}</p>}
      <p className="max-w-md text-sm text-muted-foreground">{copy.emptyBody}</p>
      {hidden > 0 && <p className="max-w-md text-xs text-muted-foreground">{copy.emptyHidden(hidden)}</p>}
      <Button asChild variant="secondary" className="min-h-11">
        <Link href={routes.dashboard}>{copy.emptyAction}</Link>
      </Button>
    </section>
  );
}

function WrappedStory({ data, language }: { data: GroupWrappedData; language: Language }) {
  const content = socialContent[language].wrapped.story;
  const status = plannerContent[language].status;
  const workloadLabels = socialContent[language].workload.buckets;
  const peak = Math.max(1, ...data.days.map((day) => day.contributors));

  return (
    <article className="paper-sheet grid gap-5 overflow-hidden" data-focus aria-labelledby="story-title">
      <header className="grid gap-1 rounded-sm border-2 border-foreground bg-secondary p-4 shadow-control">
        <p className="text-xs font-extrabold uppercase">{content.kicker}</p>
        <h2 id="story-title" className="font-heading text-3xl leading-tight">
          {data.groupName}
        </h2>
        <p className="text-sm font-bold">{content.range(formatDayMonth(data.from, language), formatDayMonth(data.to, language))}</p>
      </header>

      <section className="grid gap-1">
        <p className="text-xs font-extrabold uppercase text-muted-foreground">{content.hoursLabel}</p>
        <p className="font-heading text-5xl leading-none">{formatHours(data.totals.minutes, language)}</p>
        <p className="text-sm font-semibold">{content.keptDays(data.streak.keptDays, data.dayCount)}</p>
        {data.hiddenMembers > 0 && <p className="text-xs text-muted-foreground">{content.hiddenNote(data.hiddenMembers)}</p>}
      </section>

      <ol className="flex h-20 items-end gap-0.5" aria-hidden>
        {data.days.map((day) => (
          <li
            key={day.date}
            className={cn("flex-1 rounded-t-[2px] border border-foreground", day.date === data.bestDay?.date ? "bg-secondary" : "bg-comfortable")}
            style={{ height: `${Math.max(4, (day.contributors / peak) * 100)}%` }}
          />
        ))}
      </ol>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          [content.activeDays, `${data.totals.activeDays}/${data.dayCount}`],
          [content.longestRun, String(data.streak.longestRun)],
          [content.sessions, String(data.totals.focusSessions)],
          [content.installments, String(data.totals.installments)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-sm border-2 border-foreground bg-surface p-3">
            <dt className="text-xs font-bold text-muted-foreground">{label}</dt>
            <dd className="font-heading text-2xl tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <section className="grid gap-2">
        {data.bestDay && <p className="text-sm font-bold">{content.bestDay(formatDayMonth(data.bestDay.date, language), data.bestDay.contributors)}</p>}
        {data.streak.repairedDays > 0 && <p className="text-sm">{content.repaired(data.streak.repairedDays)}</p>}
        <p className="text-xs font-extrabold uppercase text-muted-foreground">{content.milestones}</p>
        {data.milestones.length === 0 ? (
          <p className="text-sm text-muted-foreground">{content.noMilestones}</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {data.milestones.map((days) => (
              <li key={days}>
                <BadgeSticker days={days} label={socialContent[language].streak.milestone(days)} reached />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="grid gap-2">
        <h3 className="text-xs font-extrabold uppercase text-muted-foreground">{content.membersTitle}</h3>
        <ul className="ledger">
          {data.members.map((member, index) => (
            <li key={member.userId} className="ledger-row grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
              <FriendAvatar name={member.name} index={index} size="sm" />
              <span className="grid min-w-0">
                <span className="truncate font-bold">{member.name}</span>
                <span className="text-xs text-muted-foreground">{content.memberDays(member.contributedDays)}</span>
              </span>
              <span className="text-right text-sm font-bold">
                {member.minutes === null ? <span className="text-xs text-muted-foreground">{content.memberHidden}</span> : formatHours(member.minutes, language)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-2">
        <h3 className="text-xs font-extrabold uppercase text-muted-foreground">{content.workloadTitle}</h3>
        {data.workload && data.workload.hidden < data.members.length ? (
          <p className="flex flex-wrap gap-2 text-sm">
            <span className="status-chip" data-status="comfortable">{`${status.comfortable} · ${data.workload.comfortable}`}</span>
            <span className="status-chip" data-status="busy">{`${status.busy} · ${data.workload.busy}`}</span>
            <span className="status-chip" data-status="overload">{`${status.overload} · ${data.workload.overload}`}</span>
            {data.workload.noCapacity > 0 && <span className="status-chip">{`${workloadLabels.noCapacity} · ${data.workload.noCapacity}`}</span>}
            {data.workload.hidden > 0 && <span className="status-chip">{`${workloadLabels.hidden} · ${data.workload.hidden}`}</span>}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">{content.workloadNone}</p>
        )}
      </section>
    </article>
  );
}

function ShareImage({ data, language }: { data: GroupWrappedData; language: Language }) {
  const content = socialContent[language].wrapped;
  const story = content.story;
  const hours = formatHours(data.totals.minutes, language);

  const card = useMemo<WrappedCard>(() => {
    const bestIndex = data.bestDay ? data.days.findIndex((day) => day.date === data.bestDay?.date) : -1;
    const members = Math.max(1, data.members.length);
    return {
      brand: "CitiCho",
      kicker: story.kicker,
      range: story.range(formatDayMonth(data.from, language), formatDayMonth(data.to, language)),
      headline: data.groupName,
      hoursLabel: story.hoursLabel,
      hours,
      trend: story.keptDays(data.streak.keptDays, data.dayCount),
      // Bars as the share of members who contributed (full group = full bar).
      days: data.days.map((day) => (day.contributors / members) * 60),
      bestIndex: bestIndex >= 0 ? bestIndex : null,
      stats: [
        { value: `${data.totals.activeDays}/${data.dayCount}`, label: story.activeDays },
        { value: String(data.streak.longestRun), label: story.longestRun },
        { value: String(data.totals.focusSessions), label: story.sessions },
      ],
      personaLabel: story.persona,
      persona: socialContent[language].home.members(data.members.length),
      footer: story.footer,
    };
  }, [data, language, story, hours]);

  const [image, setImage] = useState<ImageState>({ status: "loading" });
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let url: string | null = null;
    renderWrappedCard(card)
      .then((blob) => {
        if (cancelled) return;
        const file = new File([blob], content.fileName, { type: "image/png" });
        url = URL.createObjectURL(blob);
        setImage({ status: "ready", file, url });
        setCanShare(typeof navigator.canShare === "function" && navigator.canShare({ files: [file] }));
      })
      .catch(() => {
        if (!cancelled) setImage({ status: "failed" });
      });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [card, content.fileName]);

  async function share() {
    if (image.status !== "ready") return;
    try {
      await navigator.share({ files: [image.file], title: story.kicker, text: content.shareText(data.groupName, hours, data.streak.longestRun) });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) toast.error(content.imageFailed);
    }
  }

  return (
    <section className="paper-plain grid grid-cols-[7.5rem_minmax(0,1fr)] items-start gap-4" aria-label={content.share}>
      <div className="aspect-9/16 w-30 overflow-hidden rounded-md border-2 border-foreground bg-surface shadow-control">
        {image.status === "ready" ? (
          // A blob URL made on the device: next/image cannot optimise it.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image.url} alt={story.kicker} className="size-full object-cover" />
        ) : (
          <p className="grid size-full place-items-center p-3 text-center text-xs font-bold motion-safe:animate-pulse" role="status">
            {image.status === "loading" ? content.preparing : content.imageFailed}
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {canShare && (
          <Button type="button" variant="secondary" className="min-h-11" onClick={share}>
            <PiShareNetworkBold aria-hidden />
            {content.share}
          </Button>
        )}
        {image.status === "ready" && (
          <Button asChild variant={canShare ? "outline" : "secondary"} className="min-h-11">
            <a href={image.url} download={image.file.name}>
              <PiDownloadSimpleBold aria-hidden />
              {content.download}
            </a>
          </Button>
        )}
      </div>
    </section>
  );
}
