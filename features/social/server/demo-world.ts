import "server-only";
import { demoAccounts, type DemoKey } from "@/features/auth/domain";
import { ensureDemoAccount } from "@/features/auth/server/demo-provisioning";
import { addDays, todayIn, type IsoDate, type IsoWeekday } from "@/features/planner/domain/dates";
import { buildDemoSeed } from "@/features/planner/domain/demo-seed";
import { replaceWithSeed } from "@/features/planner/server/repository";
import type { Language } from "@/lib/preferences";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { zonedTimestamp } from "../domain/clock";
import { computeGroupStreak, type ContributionRow, type GroupMemberInfo } from "../domain/group";
import { personalTaskTitle } from "../domain/group-tasks";
import { groupTaskContent } from "../task-content";

/**
 * The demo world: three real demo accounts (Alya, Raka, Nadia) that are
 * friends, share one streak group with a chat history, and have one open
 * invitation and one open friend request, so every social flow can be tried
 * by signing in as two of them in two browsers. Everything is real rows in
 * the same tables real accounts use; only the starting content is made up,
 * and the app labels it "Data simulasi". Written with the service-role
 * client, which is allowed for the demo accounts only (lib/supabase/admin.ts).
 */

type Admin = ReturnType<typeof createSupabaseAdminClient>;
type PlannerClient = Parameters<typeof replaceWithSeed>[0];

const copy: Record<
  Language,
  {
    group: string;
    groupDescription: string;
    secondGroup: string;
    secondDescription: string;
    chat: { from: DemoKey; body: string; replyTo?: number; daysAgo: number; minute: number }[];
    announcement: string;
    progressBody: string;
    task: { title: string; description: string; parts: [string, number][] };
  }
> = {
  id: {
    group: "Kelompok Basis Data",
    groupDescription: "Saling jaga ritme sampai laporan basis data terkumpul.",
    secondGroup: "Tim PKM Raka",
    secondDescription: "Proposal PKM, dicicil bareng tiap hari.",
    chat: [
      { from: "alya", body: "Halo semua! Target kita: tiap hari minimal satu cicilan 30 menit ya.", daysAgo: 3, minute: 19 * 60 },
      { from: "raka", body: "Siap. Aku pegang bagian query join.", daysAgo: 3, minute: 19 * 60 + 12 },
      { from: "nadia", body: "Aku bantu ERD. Kalau ada yang macet, kabari di sini.", daysAgo: 2, minute: 9 * 60 + 5 },
      { from: "alya", body: "Kemarin aku kelewatan, makasih sudah pakai penyelamat streak.", daysAgo: 1, minute: 8 * 60 + 30 },
      { from: "raka", body: "Santai, yang penting lanjut lagi.", replyTo: 3, daysAgo: 1, minute: 8 * 60 + 41 },
    ],
    announcement: "Minggu depan minggu ujian. Cicil sedikit-sedikit, jangan dipaksa.",
    progressBody: "",
    task: {
      title: "Laporan akhir Basis Data",
      description: "Format IEEE, maksimal 15 halaman. Draf dikumpulkan lewat LMS.",
      parts: [
        ["Bab 1 Pendahuluan", 120],
        ["Query join dan uji performa", 180],
        ["ERD dan skema tabel", 180],
        ["Kesimpulan dan penyuntingan", 120],
      ],
    },
  },
  en: {
    group: "Database study group",
    groupDescription: "Keeping each other on pace until the database report is in.",
    secondGroup: "Raka's research team",
    secondDescription: "The research proposal, a little every day.",
    chat: [
      { from: "alya", body: "Hi all! Our goal: at least one 30-minute installment each, every day.", daysAgo: 3, minute: 19 * 60 },
      { from: "raka", body: "Deal. I'll take the join queries.", daysAgo: 3, minute: 19 * 60 + 12 },
      { from: "nadia", body: "I'll help with the ERD. If anyone gets stuck, say so here.", daysAgo: 2, minute: 9 * 60 + 5 },
      { from: "alya", body: "I missed a day, thanks for using the streak saver.", daysAgo: 1, minute: 8 * 60 + 30 },
      { from: "raka", body: "No worries, we just keep going.", replyTo: 3, daysAgo: 1, minute: 8 * 60 + 41 },
    ],
    announcement: "Next week is exam week. Small installments, no forcing.",
    progressBody: "",
    task: {
      title: "Database final report",
      description: "IEEE format, 15 pages at most. Drafts go in through the LMS.",
      parts: [
        ["Chapter 1 introduction", 120],
        ["Join queries and performance tests", 180],
        ["ERD and table schema", 180],
        ["Conclusion and editing", 120],
      ],
    },
  },
};

/** Ids of the demo accounts, creating any that do not exist yet. */
async function demoIds(admin: Admin): Promise<Record<DemoKey, string>> {
  const { data } = await admin
    .from("public_profiles")
    .select("id, username")
    .in(
      "username",
      demoAccounts.map((account) => account.username),
    );
  const ids = {} as Record<DemoKey, string>;
  for (const account of demoAccounts) {
    const found = data?.find((row) => row.username === account.username);
    ids[account.key] = found ? found.id : await ensureDemoAccount(account);
  }
  return ids;
}

async function plannerIsEmpty(admin: Admin, userId: string) {
  const { count } = await admin
    .from("deadlines")
    .select("id", { count: "exact", head: true })
    .eq("owner_id", userId);
  return (count ?? 0) === 0;
}

async function timeZoneOf(admin: Admin, userId: string) {
  const { data } = await admin.from("profiles").select("time_zone").eq("id", userId).maybeSingle();
  return data?.time_zone ?? "Asia/Jakarta";
}

function must(result: { error: unknown }) {
  if (result.error) throw result.error;
}

/**
 * Makes sure the demo world exists. With `reset`, the caller's planner data
 * and the whole shared part (groups, friendships, chat, notifications of the
 * demo accounts) start over; the other demo accounts keep their own planner
 * data unless it is empty, so one visitor's reset does not wipe another's
 * tasks.
 */
export async function ensureDemoWorld(language: Language, options: { reset: boolean; caller: DemoKey }) {
  const admin = createSupabaseAdminClient();
  const ids = await demoIds(admin);

  for (const account of demoAccounts) {
    const id = ids[account.key];
    const resetThis = options.reset && account.key === options.caller;
    if (!resetThis && !(await plannerIsEmpty(admin, id))) continue;
    const today = todayIn(await timeZoneOf(admin, id));
    await replaceWithSeed(admin as unknown as PlannerClient, id, buildDemoSeed(today, language, account.key));
    await admin.from("public_profiles").update({ username: account.username }).eq("id", id);
  }

  if (!options.reset) {
    const { count } = await admin
      .from("groups")
      .select("id", { count: "exact", head: true })
      .eq("created_by", ids.alya);
    if ((count ?? 0) > 0) return;
  }

  await clearWorld(admin, ids);
  await seedWorld(admin, ids, language);
}

async function clearWorld(admin: Admin, ids: Record<DemoKey, string>) {
  const all = Object.values(ids);
  const list = `(${all.join(",")})`;
  must(await admin.from("groups").delete().in("created_by", all));
  must(await admin.from("friendships").delete().in("requester_id", all).in("addressee_id", all));
  must(await admin.from("nudges").delete().or(`sender_id.in.${list},recipient_id.in.${list}`));
  must(await admin.from("notifications").delete().in("recipient_id", all));
}

async function seedWorld(admin: Admin, ids: Record<DemoKey, string>, language: Language) {
  const text = copy[language];
  const timeZone = await timeZoneOf(admin, ids.alya);
  const today = todayIn(timeZone);
  const at = (daysAgo: number, minute: number) => zonedTimestamp(addDays(today, -daysAgo), minute, timeZone);

  must(
    await admin.from("friendships").insert([
      { requester_id: ids.alya, addressee_id: ids.raka, status: "accepted", created_at: at(20, 600), responded_at: at(20, 640) },
      { requester_id: ids.nadia, addressee_id: ids.alya, status: "accepted", created_at: at(15, 700), responded_at: at(15, 720) },
    ]),
  );

  const { startDaysAgo, repairs } = await planStart(admin, ids, today);
  const group = await admin
    .from("groups")
    .insert({ name: text.group, description: text.groupDescription, created_by: ids.alya, created_at: at(startDaysAgo, 18 * 60) })
    .select("id")
    .single();
  if (group.error) throw group.error;
  const groupId = group.data.id;

  must(
    await admin.from("group_members").insert([
      { group_id: groupId, user_id: ids.alya, role: "owner", joined_on: addDays(today, -startDaysAgo), joined_at: at(startDaysAgo, 18 * 60), workload_sharing: "detailed" },
      { group_id: groupId, user_id: ids.raka, role: "member", joined_on: addDays(today, -startDaysAgo), joined_at: at(startDaysAgo, 18 * 60 + 20), workload_sharing: "basic", auto_share_progress: true },
      { group_id: groupId, user_id: ids.nadia, role: "member", joined_on: addDays(today, -startDaysAgo), joined_at: at(startDaysAgo, 18 * 60 + 45), workload_sharing: "private" },
    ]),
  );

  must(
    await admin.from("group_messages").insert([
      { group_id: groupId, kind: "system", payload: { event: "created", user_id: ids.alya }, created_at: at(startDaysAgo, 18 * 60) },
      { group_id: groupId, kind: "system", payload: { event: "joined", user_id: ids.raka }, created_at: at(startDaysAgo, 18 * 60 + 20) },
      { group_id: groupId, kind: "system", payload: { event: "joined", user_id: ids.nadia }, created_at: at(startDaysAgo, 18 * 60 + 45) },
    ]),
  );

  // Chat, oldest first, so replies can point back. The two lines about the
  // missed day are left out when no day needed bridging.
  const chatIds: string[] = [];
  const chat = repairs.length ? text.chat : text.chat.slice(0, 3);
  for (const message of chat) {
    const daysAgo = Math.min(message.daysAgo, startDaysAgo);
    const inserted = await admin
      .from("group_messages")
      .insert({
        group_id: groupId,
        sender_id: ids[message.from],
        kind: "text",
        body: message.body,
        reply_to: message.replyTo === undefined ? null : (chatIds[message.replyTo] ?? null),
        created_at: at(daysAgo, message.minute),
      })
      .select("id")
      .single();
    if (inserted.error) throw inserted.error;
    chatIds.push(inserted.data.id);
  }
  // Raka shares progress automatically: a card for yesterday's session.
  must(
    await admin.from("group_messages").insert({
      group_id: groupId,
      sender_id: ids.raka,
      kind: "progress",
      body: text.progressBody,
      payload: { source: "focus", minutes: 60 },
      created_at: at(1, 20 * 60),
    }),
  );
  must(
    await admin.from("message_reactions").insert([
      { message_id: chatIds[0], group_id: groupId, user_id: ids.raka, emoji: "💪" },
      { message_id: chatIds[0], group_id: groupId, user_id: ids.nadia, emoji: "💪" },
      ...(chatIds[4] ? [{ message_id: chatIds[4], group_id: groupId, user_id: ids.alya, emoji: "❤️" }] : []),
    ]),
  );

  // Bridge the missed day the start date was picked around, as Raka did.
  for (const day of repairs) {
    must(await admin.from("group_streak_repairs").insert({ group_id: groupId, repaired_on: day, repaired_by: ids.raka, created_at: at(1, 8 * 60) }));
  }

  await seedGroupTask(admin, ids, groupId, language, today, at);

  // The seeding above set off chat notifications; start the inboxes clean,
  // then add what a visitor should find: an announcement, a friend request
  // and an invitation to a second group.
  must(await admin.from("notifications").delete().in("recipient_id", Object.values(ids)));
  must(
    await admin.from("group_messages").insert({
      group_id: groupId,
      sender_id: ids.alya,
      kind: "announcement",
      body: text.announcement,
    }),
  );
  must(await admin.from("friendships").insert({ requester_id: ids.raka, addressee_id: ids.nadia }));

  const second = await admin
    .from("groups")
    .insert({ name: text.secondGroup, description: text.secondDescription, created_by: ids.raka })
    .select("id")
    .single();
  if (second.error) throw second.error;
  must(
    await admin.from("group_members").insert({ group_id: second.data.id, user_id: ids.raka, role: "owner", joined_on: today }),
  );
  must(await admin.from("group_messages").insert({ group_id: second.data.id, kind: "system", payload: { event: "created", user_id: ids.raka } }));
  must(await admin.from("group_invitations").insert({ group_id: second.data.id, inviter_id: ids.raka, invitee_id: ids.alya }));
}

/**
 * One group task: Alya finished the first part, Raka holds the second (it
 * sits in his planner with an hour done), two parts are open to take.
 */
async function seedGroupTask(
  admin: Admin,
  ids: Record<DemoKey, string>,
  groupId: string,
  language: Language,
  today: IsoDate,
  at: (daysAgo: number, minute: number) => string,
) {
  const text = copy[language].task;
  const words = groupTaskContent[language];
  const task = await admin
    .from("group_tasks")
    .insert({ group_id: groupId, created_by: ids.alya, title: text.title, description: text.description, due_date: addDays(today, 10), difficulty: 4, created_at: at(2, 20 * 60) })
    .select("id")
    .single();
  // Before the group tasks migration the table is missing: skip quietly.
  if (task.error) return;

  const [first, second, third, fourth] = text.parts;
  const rakaTitle = personalTaskTitle(second[0], text.title);
  // A reset leaves Raka's earlier copy behind (the group it pointed at is gone).
  must(await admin.from("deadlines").delete().eq("owner_id", ids.raka).eq("title", rakaTitle));
  const personal = await admin
    .from("deadlines")
    .insert({
      owner_id: ids.raka,
      title: rakaTitle,
      description: words.personalDescription(text.title, copy[language].group, text.description),
      due_date: addDays(today, 10),
      estimated_minutes: second[1],
      completed_minutes: 60,
      difficulty: 4,
      status: "doing",
    })
    .select("id")
    .single();
  if (personal.error) throw personal.error;

  must(
    await admin.from("group_task_parts").insert([
      { task_id: task.data.id, group_id: groupId, position: 0, title: first[0], estimated_minutes: first[1], completed_minutes: first[1], status: "done", assignee_id: ids.alya, claimed_at: at(2, 20 * 60 + 5), done_at: at(1, 21 * 60) },
      { task_id: task.data.id, group_id: groupId, position: 1, title: second[0], estimated_minutes: second[1], completed_minutes: 60, status: "claimed", assignee_id: ids.raka, deadline_id: personal.data.id, claimed_at: at(2, 20 * 60 + 15) },
      { task_id: task.data.id, group_id: groupId, position: 2, title: third[0], estimated_minutes: third[1] },
      { task_id: task.data.id, group_id: groupId, position: 3, title: fourth[0], estimated_minutes: fourth[1] },
    ]),
  );
  must(
    await admin.from("group_messages").insert([
      { group_id: groupId, kind: "system", payload: { event: "task_created", user_id: ids.alya, task: text.title, parts: 4 }, created_at: at(2, 20 * 60) },
      { group_id: groupId, kind: "system", payload: { event: "part_claimed", user_id: ids.alya, part: first[0], task: text.title }, created_at: at(2, 20 * 60 + 5) },
      { group_id: groupId, kind: "system", payload: { event: "part_claimed", user_id: ids.raka, part: second[0], task: text.title }, created_at: at(2, 20 * 60 + 15) },
      { group_id: groupId, kind: "system", payload: { event: "part_done", user_id: ids.alya, part: first[0], task: text.title }, created_at: at(1, 21 * 60) },
    ]),
  );
}

/** Daily contribution of the demo accounts, as group_contributions() would report it. */
async function readContributions(admin: Admin, ids: Record<DemoKey, string>, from: IsoDate, to: IsoDate) {
  const { data, error } = await admin
    .from("progress_logs")
    .select("owner_id, logged_on, minutes")
    .in("owner_id", Object.values(ids))
    .gte("logged_on", from)
    .lte("logged_on", to);
  if (error) throw error;
  const totals = new Map<string, number>();
  for (const row of data) {
    const key = `${row.owner_id}|${row.logged_on}`;
    totals.set(key, (totals.get(key) ?? 0) + row.minutes);
  }
  return [...totals].map(([key, minutes]): ContributionRow => {
    const [userId, day] = key.split("|");
    return { userId, day, contributed: minutes >= 30, minutes, focusMinutes: null, focusSessions: null, installments: null };
  });
}

const longestStart = 7;

/**
 * The longest start (up to a week back) whose every missed day can still be
 * bridged with the penyelamat the rules allow, so the demo opens on a live
 * streak computed from the real seeded sessions rather than a made-up number.
 */
async function planStart(
  admin: Admin,
  ids: Record<DemoKey, string>,
  today: IsoDate,
): Promise<{ startDaysAgo: number; repairs: IsoDate[] }> {
  const [{ data }, contributions] = await Promise.all([
    admin.from("profiles").select("id, work_days").in("id", Object.values(ids)),
    readContributions(admin, ids, addDays(today, -longestStart), today),
  ]);
  const membersFrom = (joinedOn: IsoDate): GroupMemberInfo[] =>
    demoAccounts.map((account) => ({
      userId: ids[account.key],
      username: account.username,
      displayName: account.name,
      role: account.key === "alya" ? "owner" : "member",
      joinedOn,
      workloadSharing: "private",
      autoShareProgress: false,
      workDays: (data?.find((row) => row.id === ids[account.key])?.work_days ?? [1, 2, 3, 4, 5]) as IsoWeekday[],
      isMe: false,
    }));

  for (let daysAgo = longestStart; daysAgo >= 2; daysAgo -= 1) {
    const members = membersFrom(addDays(today, -daysAgo));
    const repairs: IsoDate[] = [];
    let streak = computeGroupStreak({ members, contributions, today, repairs, historyDays: 56 });
    while (streak?.repairable && repairs.length < 2) {
      repairs.push(streak.repairable);
      streak = computeGroupStreak({ members, contributions, today, repairs, historyDays: 56 });
    }
    if (streak && !streak.days.some((day) => day.state === "missed")) return { startDaysAgo: daysAgo, repairs };
  }
  return { startDaysAgo: 1, repairs: [] };
}
