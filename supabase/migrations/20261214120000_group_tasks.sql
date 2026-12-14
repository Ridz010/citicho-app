-- CitiCho: Tugas Kelompok (shared group tasks split into parts).
--
-- Run after 20261214000000_collaboration.sql, in the Supabase SQL Editor.
--
-- A group task is broken into parts. A member takes a part with
-- claim_group_task_part(): only then does one task appear in that member's
-- own planner (public.deadlines), with the part's estimate, the task's due
-- date and difficulty. From there it is an ordinary personal task: the same
-- Skor Beban, Cicilan 30 Menit and focus sessions. Progress flows one way,
-- from the personal task to the part, through a trigger; nothing here ever
-- writes to a member's planner except the claim that member makes and the
-- delete that member asks for when letting a part go.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.group_tasks (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups (id) on delete cascade,
  created_by uuid references auth.users (id) on delete set null,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  description text not null default '' check (char_length(description) <= 1000),
  due_date date not null,
  difficulty smallint not null default 3 check (difficulty between 1 and 5),
  created_at timestamptz not null default now()
);

create index group_tasks_group_due_idx on public.group_tasks (group_id, due_date);

create table public.group_task_parts (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.group_tasks (id) on delete cascade,
  -- Copied from the task so RLS needs no join.
  group_id uuid not null references public.groups (id) on delete cascade,
  position smallint not null check (position between 0 and 999),
  title text not null check (char_length(btrim(title)) between 1 and 120),
  estimated_minutes integer not null
    check (estimated_minutes between 30 and 6000 and estimated_minutes % 30 = 0),
  completed_minutes integer not null default 0
    check (completed_minutes >= 0 and completed_minutes % 30 = 0),
  status text not null default 'open' check (status in ('open', 'claimed', 'done')),
  assignee_id uuid references auth.users (id) on delete set null,
  -- The personal task the claim created. Deleting it frees the part.
  deadline_id uuid unique references public.deadlines (id) on delete set null,
  claimed_at timestamptz,
  done_at timestamptz,
  unique (task_id, position),
  constraint group_task_parts_progress_within_estimate check (completed_minutes <= estimated_minutes),
  constraint group_task_parts_open_is_free check (status <> 'open' or (assignee_id is null and deadline_id is null)),
  constraint group_task_parts_claimed_has_owner check (status <> 'claimed' or (assignee_id is not null and deadline_id is not null))
);

create index group_task_parts_task_idx on public.group_task_parts (task_id, position);
create index group_task_parts_assignee_idx on public.group_task_parts (assignee_id) where assignee_id is not null;

alter table public.group_tasks enable row level security;
alter table public.group_task_parts enable row level security;

create policy "group_tasks: members read" on public.group_tasks
  for select to authenticated using (public.is_group_member(group_id));
create policy "group_tasks: creator or owner deletes" on public.group_tasks
  for delete to authenticated using (
    public.is_group_member(group_id)
    and ((select auth.uid()) = created_by or public.is_group_owner(group_id))
  );
create policy "group_task_parts: members read" on public.group_task_parts
  for select to authenticated using (public.is_group_member(group_id));

-- Everything else goes through the functions below.
revoke insert, update on public.group_tasks from authenticated;
revoke insert, update, delete on public.group_task_parts from authenticated;
revoke all on public.group_tasks, public.group_task_parts from anon;

-- ---------------------------------------------------------------------------
-- Notifications: a new kind and its own switch in the preferences
-- ---------------------------------------------------------------------------

alter table public.notifications drop constraint if exists notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check check (kind in (
  'friend_request', 'friend_accepted', 'group_invite', 'member_joined',
  'chat', 'announcement', 'progress', 'nudge', 'streak', 'group_task'
));

alter table public.notification_preferences
  add column tasks boolean not null default true;

create or replace function public.notify(
  p_recipient uuid, p_kind text, p_group uuid, p_actor uuid, p_payload jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  allowed boolean;
begin
  if p_recipient is null or p_recipient = p_actor then
    return;
  end if;
  select case p_kind
      when 'friend_request' then friend_requests
      when 'friend_accepted' then friend_requests
      when 'group_invite' then invitations
      when 'member_joined' then invitations
      when 'chat' then chat
      when 'announcement' then chat
      when 'progress' then progress
      when 'nudge' then nudges
      when 'streak' then streak
      when 'group_task' then tasks
    end
    into allowed
    from public.notification_preferences where user_id = p_recipient;
  -- No row means the defaults, which are all on.
  if allowed is false then
    return;
  end if;
  -- The group name travels with the notification: an invitee cannot read the group yet.
  if p_group is not null then
    p_payload := coalesce(p_payload, '{}'::jsonb)
      || jsonb_build_object('group_name', (select name from public.groups where id = p_group));
  end if;
  -- Chat collapses into one unread notification per group.
  if p_kind = 'chat' then
    update public.notifications
      set payload = jsonb_set(payload, '{count}', to_jsonb(coalesce((payload ->> 'count')::integer, 1) + 1)),
          actor_id = p_actor,
          created_at = now()
      where recipient_id = p_recipient and kind = 'chat' and group_id = p_group and read_at is null;
    if found then
      return;
    end if;
    p_payload := coalesce(p_payload, '{}'::jsonb) || '{"count": 1}'::jsonb;
  end if;
  insert into public.notifications (recipient_id, kind, group_id, actor_id, payload)
    values (p_recipient, p_kind, p_group, p_actor, coalesce(p_payload, '{}'::jsonb));
end;
$$;

-- ---------------------------------------------------------------------------
-- Part state rules
-- ---------------------------------------------------------------------------

-- A part that loses its member or its personal task (deleted task, deleted
-- account, member left, released) goes back to open, unless it was done.
create or replace function public.normalize_group_task_part()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status <> 'done' and (new.assignee_id is null or new.deadline_id is null) then
    new.status := 'open';
    new.assignee_id := null;
    new.deadline_id := null;
    new.completed_minutes := 0;
    new.claimed_at := null;
    new.done_at := null;
  end if;
  return new;
end;
$$;

create trigger group_task_parts_normalize
  before update on public.group_task_parts
  for each row execute function public.normalize_group_task_part();

-- Chat lines and notifications when a part changes hands or is finished.
create or replace function public.on_group_task_part_changed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  task public.group_tasks;
  remaining integer;
begin
  select * into task from public.group_tasks where id = new.task_id;
  if not found then
    return new;
  end if;

  if old.status = 'open' and new.status = 'claimed' then
    perform public.post_system_message(new.group_id, jsonb_build_object(
      'event', 'part_claimed', 'user_id', new.assignee_id, 'part', new.title, 'task', task.title));
    perform public.notify(task.created_by, 'group_task', new.group_id, new.assignee_id,
      jsonb_build_object('event', 'claimed', 'task_id', task.id, 'title', task.title, 'part', new.title));
  elsif old.status = 'claimed' and new.status = 'open' then
    perform public.post_system_message(new.group_id, jsonb_build_object(
      'event', 'part_released', 'user_id', old.assignee_id, 'part', new.title, 'task', task.title));
  elsif old.status <> 'done' and new.status = 'done' then
    perform public.post_system_message(new.group_id, jsonb_build_object(
      'event', 'part_done', 'user_id', new.assignee_id, 'part', new.title, 'task', task.title));
    select count(*) into remaining from public.group_task_parts
      where task_id = new.task_id and id <> new.id and status <> 'done';
    if remaining = 0 then
      perform public.post_system_message(new.group_id, jsonb_build_object(
        'event', 'task_done', 'task', task.title));
      perform public.notify(m.user_id, 'group_task', new.group_id, new.assignee_id,
          jsonb_build_object('event', 'done', 'task_id', task.id, 'title', task.title))
        from public.group_members m where m.group_id = new.group_id;
    end if;
  end if;
  return new;
end;
$$;

-- Not "update of status": a status set by the normalize trigger, or by a
-- foreign key nulling deadline_id, does not count as a target column.
create trigger group_task_parts_changed
  after update on public.group_task_parts
  for each row
  when (old.status is distinct from new.status)
  execute function public.on_group_task_part_changed();

-- Progress flows from the member's personal task to the part.
create or replace function public.sync_group_task_part()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.group_task_parts p
    set estimated_minutes = new.estimated_minutes,
        completed_minutes = least(new.completed_minutes, new.estimated_minutes),
        status = case when new.status = 'done' then 'done' else 'claimed' end,
        done_at = case when new.status = 'done' then coalesce(p.done_at, now()) end
    where p.deadline_id = new.id
      and p.assignee_id = new.owner_id
      and (p.estimated_minutes, p.completed_minutes, p.status)
        is distinct from (new.estimated_minutes, least(new.completed_minutes, new.estimated_minutes),
                          case when new.status = 'done' then 'done' else 'claimed' end);
  return new;
end;
$$;

create trigger deadlines_sync_group_part
  after update on public.deadlines
  for each row
  when (old.estimated_minutes is distinct from new.estimated_minutes
    or old.completed_minutes is distinct from new.completed_minutes
    or old.status is distinct from new.status)
  execute function public.sync_group_task_part();

-- Leaving a group hands the member's unfinished parts back. Their personal
-- tasks stay in their planner, simply no longer linked.
create or replace function public.release_parts_of_leaver()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.groups where id = old.group_id) then
    update public.group_task_parts
      set assignee_id = null
      where group_id = old.group_id and assignee_id = old.user_id and status <> 'done';
  end if;
  return old;
end;
$$;

create trigger group_members_release_parts
  after delete on public.group_members
  for each row execute function public.release_parts_of_leaver();

-- ---------------------------------------------------------------------------
-- Functions the app calls (RPC)
-- ---------------------------------------------------------------------------

-- p_parts: [{"title": "...", "minutes": 120}, ...], one to twelve parts.
create or replace function public.create_group_task(
  p_group uuid,
  p_title text,
  p_description text,
  p_due date,
  p_difficulty integer,
  p_parts jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  today date;
  new_id uuid;
  part_count integer;
begin
  if me is null or not exists (select 1 from public.group_members where group_id = p_group and user_id = me) then
    raise exception 'not_member';
  end if;
  today := public.user_today(me);
  if p_due < today then
    raise exception 'due_in_past';
  end if;
  if p_due > today + 365 then
    raise exception 'due_too_far';
  end if;
  part_count := case when jsonb_typeof(p_parts) = 'array' then jsonb_array_length(p_parts) else 0 end;
  if part_count not between 1 and 12 then
    raise exception 'parts_count';
  end if;
  if (select count(*) from public.group_tasks where group_id = p_group) >= 100 then
    raise exception 'too_many_tasks';
  end if;

  insert into public.group_tasks (group_id, created_by, title, description, due_date, difficulty)
    values (p_group, me, btrim(p_title), coalesce(btrim(p_description), ''), p_due, p_difficulty)
    returning id into new_id;
  insert into public.group_task_parts (task_id, group_id, position, title, estimated_minutes)
    select new_id, p_group, (item.ordinality - 1)::smallint, btrim(item.value ->> 'title'), (item.value ->> 'minutes')::integer
    from jsonb_array_elements(p_parts) with ordinality as item (value, ordinality);

  perform public.post_system_message(p_group, jsonb_build_object(
    'event', 'task_created', 'user_id', me, 'task', btrim(p_title), 'parts', part_count));
  perform public.notify(m.user_id, 'group_task', p_group, me,
      jsonb_build_object('event', 'created', 'task_id', new_id, 'title', btrim(p_title)))
    from public.group_members m where m.group_id = p_group;
  return new_id;
end;
$$;

create or replace function public.add_group_task_part(p_task uuid, p_title text, p_minutes integer)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  task public.group_tasks;
  new_id uuid;
begin
  select * into task from public.group_tasks where id = p_task;
  if not found or not exists (select 1 from public.group_members where group_id = task.group_id and user_id = me) then
    raise exception 'not_found';
  end if;
  if task.created_by is distinct from me
    and not exists (select 1 from public.group_members where group_id = task.group_id and user_id = me and role = 'owner') then
    raise exception 'task_forbidden';
  end if;
  if (select count(*) from public.group_task_parts where task_id = p_task) >= 12 then
    raise exception 'parts_count';
  end if;
  insert into public.group_task_parts (task_id, group_id, position, title, estimated_minutes)
    values (p_task, task.group_id,
      (select coalesce(max(position), -1) + 1 from public.group_task_parts where task_id = p_task),
      btrim(p_title), p_minutes)
    returning id into new_id;
  return new_id;
end;
$$;

create or replace function public.remove_group_task_part(p_part uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  part public.group_task_parts;
  task public.group_tasks;
begin
  select * into part from public.group_task_parts where id = p_part for update;
  if not found or not exists (select 1 from public.group_members where group_id = part.group_id and user_id = me) then
    raise exception 'not_found';
  end if;
  select * into task from public.group_tasks where id = part.task_id;
  if task.created_by is distinct from me
    and not exists (select 1 from public.group_members where group_id = part.group_id and user_id = me and role = 'owner') then
    raise exception 'task_forbidden';
  end if;
  if part.status <> 'open' then
    raise exception 'part_taken';
  end if;
  if (select count(*) from public.group_task_parts where task_id = part.task_id) <= 1 then
    raise exception 'last_part';
  end if;
  delete from public.group_task_parts where id = p_part;
end;
$$;

-- Takes an open part. The only place a group task reaches a personal
-- planner, and only the caller's own. Title and description come from the
-- app in the caller's language; estimate, due date and difficulty come from
-- the part and its task and cannot be changed here.
create or replace function public.claim_group_task_part(p_part uuid, p_title text, p_description text default '')
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  part public.group_task_parts;
  task public.group_tasks;
  personal uuid;
begin
  select * into part from public.group_task_parts where id = p_part for update;
  if not found or me is null
    or not exists (select 1 from public.group_members where group_id = part.group_id and user_id = me) then
    raise exception 'not_found';
  end if;
  if part.status <> 'open' then
    raise exception 'part_taken';
  end if;
  select * into task from public.group_tasks where id = part.task_id;
  if task.due_date < public.user_today(me) then
    raise exception 'task_overdue';
  end if;

  insert into public.deadlines (owner_id, title, description, due_date, estimated_minutes, difficulty)
    values (
      me,
      left(coalesce(nullif(btrim(p_title), ''), part.title), 120),
      left(coalesce(p_description, ''), 1000),
      task.due_date,
      part.estimated_minutes,
      task.difficulty
    )
    returning id into personal;

  update public.group_task_parts
    set status = 'claimed', assignee_id = me, deadline_id = personal, claimed_at = now(), completed_minutes = 0
    where id = p_part;
  return personal;
end;
$$;

-- Lets a part go. The member who holds it may also delete the personal task
-- the claim made; a group owner may free a part someone else holds, which
-- only unlinks it and never touches that person's planner.
create or replace function public.release_group_task_part(p_part uuid, p_delete_personal boolean default false)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  part public.group_task_parts;
begin
  select * into part from public.group_task_parts where id = p_part for update;
  if not found or me is null
    or not exists (select 1 from public.group_members where group_id = part.group_id and user_id = me) then
    raise exception 'not_found';
  end if;
  if part.status = 'done' then
    raise exception 'part_done';
  end if;
  if part.status <> 'claimed' then
    raise exception 'part_open';
  end if;
  if part.assignee_id <> me
    and not exists (select 1 from public.group_members where group_id = part.group_id and user_id = me and role = 'owner') then
    raise exception 'not_assignee';
  end if;

  update public.group_task_parts set assignee_id = null where id = p_part;
  if p_delete_personal and part.assignee_id = me then
    delete from public.deadlines where id = part.deadline_id and owner_id = me;
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Grants
-- ---------------------------------------------------------------------------

revoke execute on function public.normalize_group_task_part(), public.on_group_task_part_changed(),
  public.sync_group_task_part(), public.release_parts_of_leaver()
  from public, anon, authenticated;
revoke execute on function public.create_group_task(uuid, text, text, date, integer, jsonb),
  public.add_group_task_part(uuid, text, integer), public.remove_group_task_part(uuid),
  public.claim_group_task_part(uuid, text, text), public.release_group_task_part(uuid, boolean)
  from public, anon;
grant execute on function public.create_group_task(uuid, text, text, date, integer, jsonb),
  public.add_group_task_part(uuid, text, integer), public.remove_group_task_part(uuid),
  public.claim_group_task_part(uuid, text, text), public.release_group_task_part(uuid, boolean)
  to authenticated;
