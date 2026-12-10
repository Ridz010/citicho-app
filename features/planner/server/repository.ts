import "server-only";
import type { createSupabaseServerClient } from "@/lib/supabase/server";
import type { IsoDate, IsoWeekday } from "../domain/dates";
import type { DemoSeed } from "../domain/demo-seed";
import type { PlannerDeadline } from "../domain/schedule";

/**
 * Every planner query lives here. The client passed in is bound to the
 * signed-in user's session, so Row Level Security scopes each statement to
 * that user's rows; the explicit `owner_id` filters are a second fence.
 */
type Client = Awaited<ReturnType<typeof createSupabaseServerClient>>;

export class RepositoryError extends Error {
  constructor(
    readonly code: "not_found" | "conflict" | "save_failed",
    cause?: unknown,
  ) {
    super(code, { cause });
  }
}

export interface PlannerProfile {
  displayName: string;
  weeklyCapacityMinutes: number | null;
  workDays: IsoWeekday[];
  timeZone: string;
}

export interface StoredDeadline extends PlannerDeadline {
  version: number;
}

const deadlineColumns =
  "id, title, due_date, estimated_minutes, completed_minutes, version";

function toDeadline(row: {
  id: string;
  title: string;
  due_date: string;
  estimated_minutes: number;
  completed_minutes: number;
  version: number;
}): StoredDeadline {
  return {
    id: row.id,
    title: row.title,
    dueDate: row.due_date,
    estimatedMinutes: row.estimated_minutes,
    completedMinutes: row.completed_minutes,
    version: row.version,
  };
}

export async function getProfile(
  client: Client,
  userId: string,
  fallbackName: string,
): Promise<PlannerProfile> {
  const { data, error } = await client
    .from("profiles")
    .select("display_name, weekly_capacity_minutes, work_days, time_zone")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw new RepositoryError("save_failed", error);

  // Accounts created before the migration have no profile yet.
  const row =
    data ??
    (await (async () => {
      const { data: created, error: insertError } = await client
        .from("profiles")
        .insert({ id: userId, display_name: fallbackName.slice(0, 60) })
        .select("display_name, weekly_capacity_minutes, work_days, time_zone")
        .single();
      if (insertError) throw new RepositoryError("save_failed", insertError);
      return created;
    })());

  return {
    displayName: row.display_name,
    weeklyCapacityMinutes: row.weekly_capacity_minutes,
    workDays: row.work_days as IsoWeekday[],
    timeZone: row.time_zone,
  };
}

export async function updateProfile(
  client: Client,
  userId: string,
  patch: {
    displayName?: string;
    weeklyCapacityMinutes?: number | null;
    workDays?: IsoWeekday[];
  },
): Promise<void> {
  const { error } = await client
    .from("profiles")
    .update({
      display_name: patch.displayName,
      weekly_capacity_minutes: patch.weeklyCapacityMinutes,
      work_days: patch.workDays,
    })
    .eq("id", userId);
  if (error) throw new RepositoryError("save_failed", error);
}

export async function listDeadlines(
  client: Client,
  userId: string,
): Promise<StoredDeadline[]> {
  const { data, error } = await client
    .from("deadlines")
    .select(deadlineColumns)
    .eq("owner_id", userId)
    .order("due_date", { ascending: true })
    .order("id", { ascending: true });
  if (error) throw new RepositoryError("save_failed", error);
  return data.map(toDeadline);
}

export async function getDeadline(
  client: Client,
  userId: string,
  id: string,
): Promise<StoredDeadline> {
  const { data, error } = await client
    .from("deadlines")
    .select(deadlineColumns)
    .eq("owner_id", userId)
    .eq("id", id)
    .maybeSingle();
  if (error) throw new RepositoryError("save_failed", error);
  if (!data) throw new RepositoryError("not_found");
  return toDeadline(data);
}

export async function insertDeadline(
  client: Client,
  input: { title: string; dueDate: IsoDate; estimatedMinutes: number },
): Promise<StoredDeadline> {
  const { data, error } = await client
    .from("deadlines")
    .insert({
      title: input.title,
      due_date: input.dueDate,
      estimated_minutes: input.estimatedMinutes,
    })
    .select(deadlineColumns)
    .single();
  if (error) throw new RepositoryError("save_failed", error);
  return toDeadline(data);
}

/**
 * Optimistic update: succeeds only if the row still has `expectedVersion`,
 * so two tabs cannot silently overwrite each other.
 */
export async function updateDeadline(
  client: Client,
  userId: string,
  id: string,
  expectedVersion: number,
  patch: {
    title?: string;
    dueDate?: IsoDate;
    estimatedMinutes?: number;
    completedMinutes?: number;
  },
): Promise<StoredDeadline> {
  const { data, error } = await client
    .from("deadlines")
    .update({
      title: patch.title,
      due_date: patch.dueDate,
      estimated_minutes: patch.estimatedMinutes,
      completed_minutes: patch.completedMinutes,
    })
    .eq("owner_id", userId)
    .eq("id", id)
    .eq("version", expectedVersion)
    .select(deadlineColumns)
    .maybeSingle();
  if (error) throw new RepositoryError("save_failed", error);
  if (!data) throw new RepositoryError("conflict");
  return toDeadline(data);
}

export async function deleteDeadline(
  client: Client,
  userId: string,
  id: string,
): Promise<void> {
  const { error, count } = await client
    .from("deadlines")
    .delete({ count: "exact" })
    .eq("owner_id", userId)
    .eq("id", id);
  if (error) throw new RepositoryError("save_failed", error);
  if (count === 0) throw new RepositoryError("not_found");
}

export async function listWeeklyOverrides(
  client: Client,
  userId: string,
  fromWeek: IsoDate,
): Promise<Record<IsoDate, number>> {
  const { data, error } = await client
    .from("weekly_capacities")
    .select("week_start, capacity_minutes")
    .eq("owner_id", userId)
    .gte("week_start", fromWeek);
  if (error) throw new RepositoryError("save_failed", error);
  return Object.fromEntries(
    data.map((row) => [row.week_start, row.capacity_minutes]),
  );
}

export async function setWeeklyOverride(
  client: Client,
  userId: string,
  weekStart: IsoDate,
  capacityMinutes: number | null,
): Promise<void> {
  const query =
    capacityMinutes === null
      ? client
          .from("weekly_capacities")
          .delete()
          .eq("owner_id", userId)
          .eq("week_start", weekStart)
      : client.from("weekly_capacities").upsert({
          owner_id: userId,
          week_start: weekStart,
          capacity_minutes: capacityMinutes,
        });
  const { error } = await query;
  if (error) throw new RepositoryError("save_failed", error);
}

export async function hasPlannerData(
  client: Client,
  userId: string,
): Promise<boolean> {
  const { count, error } = await client
    .from("deadlines")
    .select("id", { count: "exact", head: true })
    .eq("owner_id", userId);
  if (error) throw new RepositoryError("save_failed", error);
  return (count ?? 0) > 0;
}

/** Replaces everything the user has with the demo seed. */
export async function replaceWithSeed(
  client: Client,
  userId: string,
  seed: DemoSeed,
): Promise<void> {
  const steps = [
    () => client.from("deadlines").delete().eq("owner_id", userId),
    () => client.from("weekly_capacities").delete().eq("owner_id", userId),
    () =>
      client
        .from("profiles")
        .update({
          display_name: seed.displayName,
          weekly_capacity_minutes: seed.weeklyCapacityMinutes,
          work_days: seed.workDays,
        })
        .eq("id", userId),
    () =>
      client.from("deadlines").insert(
        seed.deadlines.map((deadline) => ({
          title: deadline.title,
          due_date: deadline.dueDate,
          estimated_minutes: deadline.estimatedMinutes,
          completed_minutes: deadline.completedMinutes,
        })),
      ),
    () =>
      client.from("weekly_capacities").insert(
        seed.weeklyOverrides.map((override) => ({
          week_start: override.weekStart,
          capacity_minutes: override.capacityMinutes,
        })),
      ),
  ];

  for (const step of steps) {
    const { error } = await step();
    if (error) throw new RepositoryError("save_failed", error);
  }
}
