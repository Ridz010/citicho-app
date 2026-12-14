-- CitiCho: editing Tugas Kelompok.
--
-- Run after 20261214120000_group_tasks.sql, in the Supabase SQL Editor.
--
-- The creator or a group owner can change a task's title, notes, deadline
-- and difficulty, and the title and estimate of a part nobody holds yet.
-- A change never reaches a member's planner by itself: holders are told,
-- and each can bring their own copy in line with sync_my_group_task_part().

create or replace function public.can_manage_group_task(p_task uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.group_tasks t
    join public.group_members m on m.group_id = t.group_id and m.user_id = (select auth.uid())
    where t.id = p_task and (t.created_by = (select auth.uid()) or m.role = 'owner')
  );
$$;

create or replace function public.update_group_task(
  p_task uuid,
  p_title text,
  p_description text,
  p_due date,
  p_difficulty integer
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  task public.group_tasks;
  today date;
begin
  select * into task from public.group_tasks where id = p_task for update;
  if not found or me is null
    or not exists (select 1 from public.group_members where group_id = task.group_id and user_id = me) then
    raise exception 'not_found';
  end if;
  if not public.can_manage_group_task(p_task) then
    raise exception 'task_forbidden';
  end if;
  -- Like a personal task: a moved deadline must fall between today and a
  -- year ahead; an unchanged one may stay in the past.
  today := public.user_today(me);
  if p_due is distinct from task.due_date then
    if p_due < today then
      raise exception 'due_in_past';
    end if;
    if p_due > today + 365 then
      raise exception 'due_too_far';
    end if;
  end if;

  update public.group_tasks
    set title = btrim(p_title),
        description = coalesce(btrim(p_description), ''),
        due_date = p_due,
        difficulty = p_difficulty
    where id = p_task;

  if btrim(p_title) is distinct from task.title or p_due is distinct from task.due_date then
    perform public.post_system_message(task.group_id, jsonb_build_object(
      'event', 'task_updated', 'user_id', me, 'task', btrim(p_title), 'previous', task.title,
      'due', p_due, 'previous_due', task.due_date));
    -- Holders decide whether their own planner follows.
    perform public.notify(p.assignee_id, 'group_task', task.group_id, me,
        jsonb_build_object('event', 'updated', 'task_id', task.id, 'title', btrim(p_title)))
      from (select distinct assignee_id from public.group_task_parts
            where task_id = p_task and status = 'claimed') p;
  end if;
end;
$$;

create or replace function public.update_group_task_part(p_part uuid, p_title text, p_minutes integer)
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
  if not public.can_manage_group_task(part.task_id) then
    raise exception 'task_forbidden';
  end if;
  -- A held part's estimate lives in the holder's planner.
  if part.status <> 'open' then
    raise exception 'part_taken';
  end if;
  update public.group_task_parts set title = btrim(p_title), estimated_minutes = p_minutes where id = p_part;
end;
$$;

-- The holder brings their own copy in line with the group task: its
-- deadline and title. Only ever the caller's own planner.
create or replace function public.sync_my_group_task_part(p_part uuid, p_title text)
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
  select * into part from public.group_task_parts where id = p_part;
  if not found or me is null or part.assignee_id is distinct from me then
    raise exception 'not_assignee';
  end if;
  if part.status <> 'claimed' or part.deadline_id is null then
    raise exception 'part_open';
  end if;
  select * into task from public.group_tasks where id = part.task_id;
  if task.due_date < public.user_today(me) then
    raise exception 'task_overdue';
  end if;
  update public.deadlines
    set due_date = task.due_date,
        title = left(coalesce(nullif(btrim(p_title), ''), title), 120)
    where id = part.deadline_id and owner_id = me;
end;
$$;

revoke execute on function public.can_manage_group_task(uuid) from public, anon;
revoke execute on function public.update_group_task(uuid, text, text, date, integer),
  public.update_group_task_part(uuid, text, integer), public.sync_my_group_task_part(uuid, text)
  from public, anon;
grant execute on function public.can_manage_group_task(uuid),
  public.update_group_task(uuid, text, text, date, integer),
  public.update_group_task_part(uuid, text, integer), public.sync_my_group_task_part(uuid, text)
  to authenticated;
