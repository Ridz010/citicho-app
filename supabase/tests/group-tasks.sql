-- Tugas Kelompok in the database itself: four accounts act in turn and every
-- rule the app relies on is checked. Run after the migrations (and after
-- collaboration.sql, which defines nothing this file needs). Stops at the
-- first failure.
\set ON_ERROR_STOP 1

insert into auth.users (id, email, raw_user_meta_data) values
  ('44444444-4444-4444-4444-444444444444', 'ana@x.test', '{"username":"ana"}'),
  ('55555555-5555-5555-5555-555555555555', 'budi@x.test', '{"username":"budi"}'),
  ('66666666-6666-6666-6666-666666666666', 'cici@x.test', '{"username":"cici"}'),
  ('77777777-7777-7777-7777-777777777777', 'dodi@x.test', '{"username":"dodi"}');

create or replace function pg_temp.as_user(p uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claim.sub', p::text, false);
  execute 'set role authenticated';
end $$;
create or replace function pg_temp.expect_error(p_sql text, p_needle text) returns text language plpgsql as $$
begin
  execute p_sql;
  raise exception 'EXPECTED ERROR (%) BUT IT SUCCEEDED: %', p_needle, p_sql;
exception when others then
  if sqlerrm like '%EXPECTED ERROR%' then raise; end if;
  if p_needle <> '' and sqlerrm not like '%' || p_needle || '%' then
    raise exception 'wrong error for %: %', p_sql, sqlerrm;
  end if;
  return 'ok: ' || sqlerrm;
end $$;
create or replace function pg_temp.check(p_ok boolean, p_what text) returns text language plpgsql as $$
begin
  if p_ok is not true then
    raise exception 'CHECK FAILED: %', p_what;
  end if;
  return 'ok: ' || p_what;
end $$;

-- Ana owns a group; Budi and Cici join. Dodi stays outside.
select pg_temp.as_user('44444444-4444-4444-4444-444444444444');
select public.create_group('Tim Laporan', '') as group_id \gset
reset role;
select public.join_group_as(:'group_id', '55555555-5555-5555-5555-555555555555', 'private');
select public.join_group_as(:'group_id', '66666666-6666-6666-6666-666666666666', 'private');
delete from public.notifications;

-- Creating: validation in the function, no direct writes.
select pg_temp.as_user('44444444-4444-4444-4444-444444444444');
select pg_temp.expect_error(format($$select public.create_group_task(%L, 'x', '', current_date - 1, 3, '[{"title":"a","minutes":60}]')$$, :'group_id'), 'due_in_past');
select pg_temp.expect_error(format($$select public.create_group_task(%L, 'x', '', current_date + 400, 3, '[{"title":"a","minutes":60}]')$$, :'group_id'), 'due_too_far');
select pg_temp.expect_error(format($$select public.create_group_task(%L, 'x', '', current_date + 5, 3, '[]')$$, :'group_id'), 'parts_count');
select pg_temp.expect_error(format($$select public.create_group_task(%L, 'x', '', current_date + 5, 3, %L)$$, :'group_id',
  (select jsonb_agg(jsonb_build_object('title', 'p' || i, 'minutes', 60)) from generate_series(1, 13) i)), 'parts_count');
select pg_temp.expect_error(format($$select public.create_group_task(%L, 'x', '', current_date + 5, 3, '[{"title":"a","minutes":45}]')$$, :'group_id'), 'check constraint');
select pg_temp.expect_error(format($$insert into public.group_tasks (group_id, title, due_date) values (%L, 'x', current_date)$$, :'group_id'), 'permission denied');
select public.create_group_task(:'group_id', 'Laporan', 'IEEE', current_date + 5, 4,
  '[{"title":"Bab 1","minutes":120},{"title":"Bab 2","minutes":180},{"title":"Bab 3","minutes":60}]') as task_id \gset
select id as part1 from public.group_task_parts where task_id = :'task_id' and position = 0 \gset
select id as part2 from public.group_task_parts where task_id = :'task_id' and position = 1 \gset
select id as part3 from public.group_task_parts where task_id = :'task_id' and position = 2 \gset
select pg_temp.expect_error(format($$update public.group_task_parts set status = 'done' where id = %L$$, :'part1'), 'permission denied');
-- Creating changes nobody's planner.
select pg_temp.check((select count(*) from public.deadlines) = 0, 'no personal task after creating');
reset role;
select pg_temp.check((select count(*) from public.notifications where kind = 'group_task' and payload->>'event' = 'created') = 2, 'both members told about the new task');

-- Dodi, outside the group, sees and takes nothing.
select pg_temp.as_user('77777777-7777-7777-7777-777777777777');
select pg_temp.check((select count(*) from public.group_tasks) + (select count(*) from public.group_task_parts) = 0, 'outsider sees no tasks');
select pg_temp.expect_error(format($$select public.claim_group_task_part(%L, 'x')$$, :'part1'), 'not_found');
select pg_temp.expect_error(format($$select public.create_group_task(%L, 'x', '', current_date + 5, 3, '[{"title":"a","minutes":60}]')$$, :'group_id'), 'not_member');
reset role;

-- Budi takes part 1: one task in his own planner, shaped by the part and task.
select pg_temp.as_user('55555555-5555-5555-5555-555555555555');
select public.claim_group_task_part(:'part1', 'Bab 1 · Laporan', 'Bagian dari tugas kelompok') as budi_task \gset
select pg_temp.check(
  (select estimated_minutes = 120 and due_date = current_date + 5 and difficulty = 4 and owner_id = auth.uid() and title = 'Bab 1 · Laporan'
   from public.deadlines where id = :'budi_task'), 'claim made the right personal task');
select pg_temp.check((select status = 'claimed' and assignee_id = auth.uid() from public.group_task_parts where id = :'part1'), 'part is claimed by budi');
reset role;
select pg_temp.check((select count(*) from public.notifications where kind = 'group_task' and payload->>'event' = 'claimed'
  and recipient_id = '44444444-4444-4444-4444-444444444444') = 1, 'creator told about the claim');

-- Cici cannot take it again, nor read Budi's planner.
select pg_temp.as_user('66666666-6666-6666-6666-666666666666');
select pg_temp.expect_error(format($$select public.claim_group_task_part(%L, 'x')$$, :'part1'), 'part_taken');
select pg_temp.check((select count(*) from public.deadlines) = 0, 'cici cannot see budi''s personal task');
select pg_temp.check((select deadline_id is not null from public.group_task_parts where id = :'part1'), 'the link exists (the app hides it from others)');
reset role;

-- Progress flows from Budi's personal task to the part.
select pg_temp.as_user('55555555-5555-5555-5555-555555555555');
update public.deadlines set completed_minutes = 60, status = 'doing' where id = :'budi_task';
select pg_temp.check((select completed_minutes = 60 and status = 'claimed' from public.group_task_parts where id = :'part1'), 'progress synced');
update public.deadlines set estimated_minutes = 150 where id = :'budi_task';
select pg_temp.check((select estimated_minutes = 150 from public.group_task_parts where id = :'part1'), 'estimate synced');
update public.deadlines set completed_minutes = 150, status = 'done' where id = :'budi_task';
select pg_temp.check((select status = 'done' and done_at is not null from public.group_task_parts where id = :'part1'), 'part done');
update public.deadlines set status = 'doing', completed_minutes = 120 where id = :'budi_task';
select pg_temp.check((select status = 'claimed' and done_at is null from public.group_task_parts where id = :'part1'), 'undo reopens the part');
update public.deadlines set status = 'done', completed_minutes = 150 where id = :'budi_task';
-- A done part cannot be let go.
select pg_temp.expect_error(format($$select public.release_group_task_part(%L, false)$$, :'part1'), 'part_done');
reset role;

-- Cici takes part 2, lets it go and deletes her copy.
select pg_temp.as_user('66666666-6666-6666-6666-666666666666');
select public.claim_group_task_part(:'part2', 'Bab 2 · Laporan') as cici_task \gset
select public.release_group_task_part(:'part2', true);
select pg_temp.check((select status = 'open' and assignee_id is null and deadline_id is null from public.group_task_parts where id = :'part2'), 'released part is open');
select pg_temp.check((select count(*) from public.deadlines) = 0, 'cici''s copy deleted on request');
-- She takes it again, then deletes the personal task herself: the part opens.
select public.claim_group_task_part(:'part2', 'Bab 2 · Laporan') as cici_task \gset
delete from public.deadlines where id = :'cici_task';
select pg_temp.check((select status = 'open' from public.group_task_parts where id = :'part2'), 'deleting the personal task frees the part');
-- And takes it once more.
select public.claim_group_task_part(:'part2', 'Bab 2 · Laporan') as cici_task \gset
reset role;

-- Budi (member) cannot free Cici's part; Ana (owner) can, without touching Cici's planner.
select pg_temp.as_user('55555555-5555-5555-5555-555555555555');
select pg_temp.expect_error(format($$select public.release_group_task_part(%L, true)$$, :'part2'), 'not_assignee');
reset role;
select pg_temp.as_user('44444444-4444-4444-4444-444444444444');
select public.release_group_task_part(:'part2', true);
select pg_temp.check((select status = 'open' from public.group_task_parts where id = :'part2'), 'owner freed the part');
reset role;
select pg_temp.check((select count(*) from public.deadlines where id = :'cici_task') = 1, 'cici''s personal task untouched by the owner');

-- Removing parts: creator or owner only, open parts only, never the last.
select pg_temp.as_user('66666666-6666-6666-6666-666666666666');
select pg_temp.expect_error(format($$select public.remove_group_task_part(%L)$$, :'part3'), 'task_forbidden');
select pg_temp.expect_error(format($$select public.add_group_task_part(%L, 'Lampiran', 60)$$, :'task_id'), 'task_forbidden');
reset role;
select pg_temp.as_user('44444444-4444-4444-4444-444444444444');
select pg_temp.expect_error(format($$select public.remove_group_task_part(%L)$$, :'part1'), 'part_taken');
select public.add_group_task_part(:'task_id', 'Lampiran', 60) as part4 \gset
select public.remove_group_task_part(:'part4');
reset role;

-- Leaving the group hands unfinished parts back; the personal task stays.
select pg_temp.as_user('66666666-6666-6666-6666-666666666666');
select public.claim_group_task_part(:'part3', 'Bab 3 · Laporan') as cici_task3 \gset
delete from public.group_members where group_id = :'group_id' and user_id = auth.uid();
reset role;
select pg_temp.check((select status = 'open' from public.group_task_parts where id = :'part3'), 'leaver''s part reopened');
select pg_temp.check((select count(*) from public.deadlines where id = :'cici_task3') = 1, 'leaver keeps the personal task');

-- Finishing every part: chat line and a notification to the others.
select public.join_group_as(:'group_id', '66666666-6666-6666-6666-666666666666', 'private');
select pg_temp.as_user('66666666-6666-6666-6666-666666666666');
insert into public.notification_preferences (tasks) values (false);
reset role;
select pg_temp.as_user('44444444-4444-4444-4444-444444444444');
select public.claim_group_task_part(:'part2', 'Bab 2') as ana_task2 \gset
select public.claim_group_task_part(:'part3', 'Bab 3') as ana_task3 \gset
update public.deadlines set status = 'done' where id in (:'ana_task2', :'ana_task3');
reset role;
select pg_temp.check((select count(*) from public.group_messages where kind = 'system' and payload->>'event' = 'task_done') = 1, 'task_done posted once');
select pg_temp.check((select count(*) from public.notifications where kind = 'group_task' and payload->>'event' = 'done'
  and recipient_id = '55555555-5555-5555-5555-555555555555') = 1, 'budi told the task is done');
select pg_temp.check((select count(*) from public.notifications where kind = 'group_task'
  and recipient_id = '66666666-6666-6666-6666-666666666666' and payload->>'event' = 'done') = 0, 'cici turned task notifications off');
select payload->>'event' as event, payload->>'part' as part from public.group_messages
  where kind = 'system' and group_id = :'group_id' order by created_at, id;

-- Editing (migration 6): creator or owner only; holders' planners do not follow by themselves.
select pg_temp.as_user('44444444-4444-4444-4444-444444444444');
select public.create_group_task(:'group_id', 'Revisi', '', current_date + 4, 3,
  '[{"title":"A","minutes":60},{"title":"B","minutes":90}]') as edit_task \gset
select id as edit_a from public.group_task_parts where task_id = :'edit_task' and position = 0 \gset
select id as edit_b from public.group_task_parts where task_id = :'edit_task' and position = 1 \gset
reset role;
select pg_temp.as_user('55555555-5555-5555-5555-555555555555');
select public.claim_group_task_part(:'edit_a', 'A · Revisi') as budi_edit_task \gset
select pg_temp.expect_error(format($$select public.update_group_task(%L, 'x', '', current_date + 9, 3)$$, :'edit_task'), 'task_forbidden');
select pg_temp.expect_error(format($$select public.update_group_task_part(%L, 'x', 60)$$, :'edit_b'), 'task_forbidden');
reset role;
delete from public.notifications;
select pg_temp.as_user('44444444-4444-4444-4444-444444444444');
select pg_temp.expect_error(format($$select public.update_group_task(%L, 'Revisi', '', current_date - 1, 3)$$, :'edit_task'), 'due_in_past');
select pg_temp.expect_error(format($$select public.update_group_task(%L, 'Revisi', '', current_date + 400, 3)$$, :'edit_task'), 'due_too_far');
select public.update_group_task(:'edit_task', 'Revisi akhir', 'baru', current_date + 9, 5);
select pg_temp.check((select title = 'Revisi akhir' and due_date = current_date + 9 and difficulty = 5 from public.group_tasks where id = :'edit_task'), 'task edited');
select pg_temp.expect_error(format($$select public.update_group_task_part(%L, 'x', 60)$$, :'edit_a'), 'part_taken');
select public.update_group_task_part(:'edit_b', 'B baru', 120);
select pg_temp.check((select title = 'B baru' and estimated_minutes = 120 from public.group_task_parts where id = :'edit_b'), 'open part edited');
reset role;
select pg_temp.check((select due_date = current_date + 4 and title = 'A · Revisi' from public.deadlines where id = :'budi_edit_task'), 'holder''s planner untouched by the edit');
select pg_temp.check((select count(*) from public.notifications where kind = 'group_task' and payload->>'event' = 'updated'
  and recipient_id = '55555555-5555-5555-5555-555555555555') = 1, 'holder told about the edit');
select pg_temp.check((select count(*) from public.group_messages where kind = 'system' and payload->>'event' = 'task_updated') = 1, 'edit posted in chat');
-- Only the holder brings their own copy in line.
select pg_temp.as_user('66666666-6666-6666-6666-666666666666');
select pg_temp.expect_error(format($$select public.sync_my_group_task_part(%L, 'x')$$, :'edit_a'), 'not_assignee');
reset role;
select pg_temp.as_user('55555555-5555-5555-5555-555555555555');
select public.sync_my_group_task_part(:'edit_a', 'A · Revisi akhir');
select pg_temp.check((select due_date = current_date + 9 and title = 'A · Revisi akhir' from public.deadlines where id = :'budi_edit_task'), 'holder synced their own copy');
reset role;

-- An overdue task cannot be taken.
insert into public.group_tasks (group_id, created_by, title, due_date) values (:'group_id', '44444444-4444-4444-4444-444444444444', 'Lama', current_date - 2) returning id as old_task \gset
insert into public.group_task_parts (task_id, group_id, position, title, estimated_minutes) values (:'old_task', :'group_id', 0, 'x', 60) returning id as old_part \gset
select pg_temp.as_user('55555555-5555-5555-5555-555555555555');
select pg_temp.expect_error(format($$select public.claim_group_task_part(%L, 'x')$$, :'old_part'), 'task_overdue');
-- Only the creator or an owner deletes a task (RLS: Budi deletes nothing).
delete from public.group_tasks where id = :'task_id';
reset role;
select pg_temp.check((select count(*) from public.group_tasks where id = :'task_id') = 1, 'member could not delete the task');
select pg_temp.as_user('44444444-4444-4444-4444-444444444444');
delete from public.group_tasks where id = :'task_id';
reset role;
select pg_temp.check((select count(*) from public.group_task_parts where task_id = :'task_id') = 0, 'parts deleted with the task');
select pg_temp.check((select count(*) from public.deadlines where id = :'budi_task') = 1, 'personal tasks stay after the group task is deleted');

-- Deleting the group removes its tasks.
delete from public.groups where id = :'group_id';
select pg_temp.check((select count(*) from public.group_tasks where group_id = :'group_id') = 0, 'tasks deleted with the group');
select 'ALL GROUP TASK CHECKS PASSED' as result;
