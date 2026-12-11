-- CitiCho: task roadmaps, focus sessions and the assistant conversation.
--
-- Run after 20261211000000_task_board_and_progress.sql, in the Supabase SQL
-- Editor. It only adds tables and columns; existing data is untouched.

-- ---------------------------------------------------------------------------
-- Roadmap: the steps a task is broken into. The assistant proposes them,
-- the person can rename, reorder by regenerating, and tick them off.
-- ---------------------------------------------------------------------------

create table public.task_steps (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  deadline_id uuid not null references public.deadlines (id) on delete cascade,
  position smallint not null check (position between 0 and 19),
  title text not null check (char_length(btrim(title)) between 1 and 160),
  estimated_minutes integer not null
    check (estimated_minutes between 30 and 6000 and estimated_minutes % 30 = 0),
  done boolean not null default false,
  done_at timestamptz,
  created_at timestamptz not null default now(),
  unique (deadline_id, position)
);

create index task_steps_owner_deadline_idx on public.task_steps (owner_id, deadline_id, position);

alter table public.task_steps enable row level security;

create policy "task_steps: owner reads" on public.task_steps
  for select to authenticated using ((select auth.uid()) = owner_id);
-- A step may only hang off a task the same person owns.
create policy "task_steps: owner inserts" on public.task_steps
  for insert to authenticated with check (
    (select auth.uid()) = owner_id
    and exists (
      select 1 from public.deadlines d
      where d.id = deadline_id and d.owner_id = (select auth.uid())
    )
  );
create policy "task_steps: owner updates" on public.task_steps
  for update to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "task_steps: owner deletes" on public.task_steps
  for delete to authenticated using ((select auth.uid()) = owner_id);

-- ---------------------------------------------------------------------------
-- Focus sessions: how long one sitting lasts and the break after it.
-- ---------------------------------------------------------------------------

alter table public.profiles
  add column focus_minutes smallint not null default 30
    check (focus_minutes between 15 and 90 and focus_minutes % 15 = 0),
  add column break_minutes smallint not null default 5
    check (break_minutes between 5 and 30 and break_minutes % 5 = 0);

-- ---------------------------------------------------------------------------
-- Assistant conversation. Kept so a consultation can continue after a
-- reload; the person can clear it at any time.
-- ---------------------------------------------------------------------------

create table public.assistant_messages (
  id bigint generated always as identity primary key,
  owner_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (char_length(content) between 1 and 4000),
  created_at timestamptz not null default now()
);

create index assistant_messages_owner_time_idx on public.assistant_messages (owner_id, created_at desc);

alter table public.assistant_messages enable row level security;

create policy "assistant_messages: owner reads" on public.assistant_messages
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "assistant_messages: owner inserts" on public.assistant_messages
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "assistant_messages: owner deletes" on public.assistant_messages
  for delete to authenticated using ((select auth.uid()) = owner_id);

-- ---------------------------------------------------------------------------
-- Progress history: a log row can now say it came from a focus session.
-- ---------------------------------------------------------------------------

alter table public.progress_logs
  add column source text not null default 'installment'
    check (source in ('installment', 'focus'));

-- A log may only point at a task the same person owns.
drop policy "progress_logs: owner inserts" on public.progress_logs;
create policy "progress_logs: owner inserts" on public.progress_logs
  for insert to authenticated with check (
    (select auth.uid()) = owner_id
    and (
      deadline_id is null
      or exists (
        select 1 from public.deadlines d
        where d.id = deadline_id and d.owner_id = (select auth.uid())
      )
    )
  );

-- ---------------------------------------------------------------------------
-- Assistant usage: the new features count toward the same hourly limit.
-- ---------------------------------------------------------------------------

alter table public.ai_requests drop constraint if exists ai_requests_feature_check;
alter table public.ai_requests add constraint ai_requests_feature_check
  check (feature in ('parse_deadline', 'weekly_brief', 'analyze_file', 'parse_many', 'roadmap', 'consult'));

revoke all on public.task_steps, public.assistant_messages from anon;
