"use client";

import Link from "next/link";
import { PiChatsCircleBold, PiListChecksBold, PiMegaphoneBold, PiUserPlusBold } from "react-icons/pi";
import { useLanguage } from "@/lib/preferences";
import { groupTabRoute, routes } from "@/lib/routes";
import { socialContent } from "../content";
import { contributionBoard } from "../domain/contribution";
import { taskProgress, type GroupTask } from "../domain/group-tasks";
import { groupTaskContent } from "../task-content";
import type { GroupSnapshot } from "../server/queries";
import ContributionCard from "./ContributionCard";
import { StreakHero, TodayMembers } from "./GroupStreakView";
import { formatStamp, linkClass } from "./shared";

/** Ringkasan: the streak, the person's own day, today per member and the latest announcement. */
export default function GroupOverview({
  snapshot,
  tasks,
  announcement,
}: {
  snapshot: GroupSnapshot;
  tasks: GroupTask[] | null;
  announcement: { body: string; senderName: string; createdAt: string } | null;
}) {
  const language = useLanguage();
  const content = socialContent[language];
  const mine = snapshot.memberToday[snapshot.me.userId]?.state ?? "pending";
  const groupId = snapshot.group.id;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="grid gap-6">
        <StreakHero snapshot={snapshot} language={language} />
        {snapshot.members.length > 1 && <TodayMembers snapshot={snapshot} language={language} />}
        <ContributionCard
          board={contributionBoard({ members: snapshot.members, contributions: snapshot.contributions, today: snapshot.today, tasks })}
          memberIndex={(userId) => Math.max(0, snapshot.members.findIndex((member) => member.userId === userId))}
        />
      </div>
      <div className="grid gap-6">
        <section className="paper-plain grid gap-2" aria-labelledby="my-day-title">
          <h2 id="my-day-title" className="sheet-title">
            {content.streak.todayTitle}
          </h2>
          <p className="text-sm font-semibold">
            {mine === "active" ? content.group.myToday.done : mine === "rest" ? content.group.myToday.rest : content.group.myToday.pending}
          </p>
          {mine === "pending" && (
            <Link href={routes.dashboard} className={linkClass}>
              {content.group.myToday.action}
            </Link>
          )}
        </section>

        {tasks && <TasksCard tasks={tasks} snapshot={snapshot} />}

        <section className="paper-plain grid gap-2" aria-labelledby="announcement-title">
          <h2 id="announcement-title" className="sheet-title inline-flex items-center gap-2">
            <PiMegaphoneBold aria-hidden />
            {content.group.latestAnnouncement}
          </h2>
          {announcement ? (
            <div className="rounded-sm border-2 border-foreground bg-secondary p-3 text-sm shadow-control">
              <p className="whitespace-pre-wrap">{announcement.body}</p>
              <p className="mt-1 text-xs font-bold">
                {announcement.senderName} · {formatStamp(announcement.createdAt, language)}
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">{content.group.noAnnouncement}</p>
          )}
          <Link href={groupTabRoute(groupId, "chat")} className={`${linkClass} gap-2`}>
            <PiChatsCircleBold aria-hidden />
            {content.group.openChat}
          </Link>
        </section>

        {snapshot.members.length < 2 && (
          <Link
            href={groupTabRoute(groupId, "members")}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-sm border-2 border-foreground bg-secondary px-4 font-extrabold shadow-control"
          >
            <PiUserPlusBold aria-hidden />
            {content.group.inviteCta}
          </Link>
        )}
      </div>
    </div>
  );
}

function TasksCard({ tasks, snapshot }: { tasks: GroupTask[]; snapshot: GroupSnapshot }) {
  const language = useLanguage();
  const content = groupTaskContent[language];
  const open = tasks.reduce((sum, task) => sum + (task.dueDate >= snapshot.today ? taskProgress(task).open : 0), 0);
  const mine = tasks.reduce(
    (sum, task) => sum + task.parts.filter((part) => part.status === "claimed" && part.assigneeId === snapshot.me.userId).length,
    0,
  );

  return (
    <section className="paper-plain grid gap-2" aria-labelledby="overview-tasks-title">
      <h2 id="overview-tasks-title" className="sheet-title inline-flex items-center gap-2">
        <PiListChecksBold aria-hidden />
        {content.overviewTitle}
      </h2>
      {tasks.length === 0 ? (
        <p className="text-sm text-muted-foreground">{content.overviewNone}</p>
      ) : (
        <ul className="grid gap-1 text-sm font-semibold">
          <li>{content.overviewMine(mine)}</li>
          <li>{content.overviewOpen(open)}</li>
        </ul>
      )}
      <Link href={groupTabRoute(snapshot.group.id, "tasks")} className={linkClass}>
        {content.overviewLink}
      </Link>
    </section>
  );
}
