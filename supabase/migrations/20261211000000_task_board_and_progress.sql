-- CitiCho: task difficulty, board status and progress history.
--
-- Run after 20261210000000_personal_planner.sql, in the Supabase SQL Editor.
-- It only adds columns and one table, so existing deadlines keep their data.

-- ---------------------------------------------------------------------------
-- Deadlines become tasks with a difficulty, a description and a board column
-- ---------------------------------------------------------------------------

alter table public.deadlines
  add column difficulty smallint not null default 3
    check (difficulty between 1 and 5),
  add column description text not null default ''
    check (char_length(description) <= 1000),
  add column status text not null default 'todo'
    check (status in ('todo', 'doing', 'done')),
  add column completed_at timestamptz;

-- Existing rows take the column their progress already implies.
update public.deadlines
set status = case
      when completed_minutes >= estimated_minutes then 'done'
      when completed_minutes > 0 then 'doing'
      else 'todo'
    end,
    completed_at = case
      when completed_minutes >= estimated_minutes then updated_at
    end;

create index deadlines_owner_status_idx on public.deadlines (owner_id, status);

-- ---------------------------------------------------------------------------
-- Progress history: one row each time work is marked done or undone.
-- Weekly statistics and the habits the assistant reads come from here.
-- ---------------------------------------------------------------------------

create table public.progress_logs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  -- Kept when the task is deleted, so past weeks still add up.
  deadline_id uuid references public.deadlines (id) on delete set null,
  -- Negative when an installment is undone.
  minutes integer not null
    check (minutes <> 0 and minutes between -6000 and 6000 and minutes % 30 = 0),
  difficulty smallint not null check (difficulty between 1 and 5),
  -- How heavy the session felt, 1 (light) to 5 (very heavy); optional.
  effort_rating smallint check (effort_rating between 1 and 5),
  logged_on date not null,
  created_at timestamptz not null default now()
);

create index progress_logs_owner_day_idx on public.progress_logs (owner_id, logged_on desc);

alter table public.progress_logs enable row level security;

create policy "progress_logs: owner reads" on public.progress_logs
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "progress_logs: owner inserts" on public.progress_logs
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "progress_logs: owner updates" on public.progress_logs
  for update to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "progress_logs: owner deletes" on public.progress_logs
  for delete to authenticated using ((select auth.uid()) = owner_id);

revoke all on public.progress_logs from anon;
