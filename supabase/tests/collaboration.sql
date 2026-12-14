-- Multi-user behaviour of the collaboration migration: three accounts act in
-- turn (auth.uid() comes from request.jwt.claim.sub) and every rule the app
-- relies on is checked in the database itself. Stops at the first failure.
\set ON_ERROR_STOP 1
-- Three accounts. The profile trigger runs, then the public profile trigger.
insert into auth.users (id, email, raw_user_meta_data) values
  ('11111111-1111-1111-1111-111111111111', 'alya@x.test', '{"username":"alya","display_name":"Alya"}'),
  ('22222222-2222-2222-2222-222222222222', 'raka@x.test', '{"username":"raka"}'),
  ('33333333-3333-3333-3333-333333333333', 'nadia@x.test', '{}');
select id, username, display_name from public.public_profiles order by username;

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

-- Alya asks Raka; Raka accepts. Nadia cannot answer for Raka.
select pg_temp.as_user('11111111-1111-1111-1111-111111111111');
insert into public.friendships (addressee_id) values ('22222222-2222-2222-2222-222222222222');
select pg_temp.expect_error($$insert into public.friendships (addressee_id, status) values ('33333333-3333-3333-3333-333333333333', 'accepted')$$, 'row-level security');
reset role;
select pg_temp.as_user('33333333-3333-3333-3333-333333333333');
select count(*) as nadia_sees_friendships from public.friendships;
update public.friendships set status = 'accepted';
reset role;
select status as still_pending from public.friendships;
select pg_temp.as_user('22222222-2222-2222-2222-222222222222');
update public.friendships set status = 'accepted', responded_at = now();
reset role;
select kind, recipient_id from public.notifications order by created_at;

-- Alya makes a group; Raka cannot read it until he joins.
select pg_temp.as_user('11111111-1111-1111-1111-111111111111');
select public.create_group('Basis Data', '') as group_id \gset
select pg_temp.expect_error($$insert into public.groups (name) values ('x')$$, 'permission denied');
-- Invite Nadia (not a friend) fails; invite Raka works; duplicate fails.
select pg_temp.expect_error(format($$insert into public.group_invitations (group_id, invitee_id) values (%L, '33333333-3333-3333-3333-333333333333')$$, :'group_id'), 'row-level security');
insert into public.group_invitations (group_id, invitee_id) values (:'group_id', '22222222-2222-2222-2222-222222222222') returning id as invite_id \gset
select pg_temp.expect_error(format($$insert into public.group_invitations (group_id, invitee_id) values (%L, '22222222-2222-2222-2222-222222222222')$$, :'group_id'), 'duplicate');
-- Owner link: stored as a hash only.
insert into public.group_invitations (group_id, token_hash) values (:'group_id', repeat('a', 64));
reset role;

select pg_temp.as_user('22222222-2222-2222-2222-222222222222');
select count(*) as raka_sees_group_before from public.groups;
select group_name, member_count from public.my_group_invitations();
select public.accept_group_invitation(:'invite_id', 'basic') = :'group_id' as joined;
select pg_temp.expect_error(format($$select public.accept_group_invitation(%L, 'basic')$$, :'invite_id'), 'invite_used');
select count(*) as raka_sees_group_after from public.groups;
-- Raka cannot make himself owner, nor change roles.
select pg_temp.expect_error(format($$update public.group_members set role = 'owner' where group_id = %L$$, :'group_id'), 'permission denied');
select pg_temp.expect_error(format($$select public.set_member_role(%L, '22222222-2222-2222-2222-222222222222', 'owner')$$, :'group_id'), 'not_owner');
-- Members cannot post announcements, can chat.
select pg_temp.expect_error(format($$insert into public.group_messages (group_id, sender_id, kind, body) values (%L, auth.uid(), 'announcement', 'x')$$, :'group_id'), 'row-level security');
insert into public.group_messages (group_id, sender_id, kind, body) values (:'group_id', auth.uid(), 'text', 'halo');
insert into public.group_messages (group_id, sender_id, kind, body) values (:'group_id', auth.uid(), 'text', 'lagi');
reset role;
select kind, recipient_id, payload->>'count' as count, payload->>'group_name' as group_name from public.notifications where kind in ('chat', 'member_joined') order by kind;

-- Nadia joins by link. A wrong or revoked token fails.
select pg_temp.as_user('33333333-3333-3333-3333-333333333333');
select state, member_count from public.preview_group_link(repeat('a', 64));
select pg_temp.expect_error($$select public.redeem_group_link(repeat('b', 64), 'private')$$, 'invite_not_found');
select public.redeem_group_link(repeat('a', 64), 'private') = :'group_id' as nadia_joined;
-- Nadia cannot read Alya's tasks or progress (personal tables stay owner-only).
select count(*) as nadia_sees_others_progress from public.progress_logs;
reset role;

-- Progress: Alya 60 min today, Raka 30, Nadia nothing yet.
insert into public.progress_logs (owner_id, minutes, difficulty, logged_on, source)
values ('11111111-1111-1111-1111-111111111111', 60, 3, public.user_today('11111111-1111-1111-1111-111111111111'), 'focus'),
       ('22222222-2222-2222-2222-222222222222', 30, 3, public.user_today('22222222-2222-2222-2222-222222222222'), 'installment');

select pg_temp.as_user('33333333-3333-3333-3333-333333333333');
-- Nadia (private) sees whether others contributed, and Raka's minutes (basic); her own minutes too.
select p.username, c.contributed, c.minutes from public.group_contributions(:'group_id', current_date - 3, current_date + 1) c
  join public.public_profiles p on p.id = c.user_id order by p.username;
-- Day not complete while Nadia has not worked (unless today is her day off).
select public.mark_group_day_complete(:'group_id') as complete_before;
-- Nudges: Nadia nudges Raka, who is done: refused. Nudging Alya: also done.
select pg_temp.expect_error(format($$insert into public.nudges (group_id, recipient_id, message_index, sent_on) values (%L, '22222222-2222-2222-2222-222222222222', 1, current_date)$$, :'group_id'), 'nudge_done');
reset role;

select pg_temp.as_user('22222222-2222-2222-2222-222222222222');
insert into public.nudges (group_id, recipient_id, message_index, sent_on) values (:'group_id', '33333333-3333-3333-3333-333333333333', 2, '2000-01-01');
select sent_on = public.user_today(auth.uid()) as sent_on_fixed from public.nudges;
select pg_temp.expect_error(format($$insert into public.nudges (group_id, recipient_id, message_index, sent_on) values (%L, '33333333-3333-3333-3333-333333333333', 2, current_date)$$, :'group_id'), 'duplicate');
-- Raka sees Nadia's contribution but not her minutes (she is private).
select p.username, c.minutes from public.group_contributions(:'group_id', current_date - 3, current_date + 1) c
  join public.public_profiles p on p.id = c.user_id where p.username like 'nadia%';
reset role;

insert into public.progress_logs (owner_id, minutes, difficulty, logged_on, source)
values ('33333333-3333-3333-3333-333333333333', 30, 3, public.user_today('33333333-3333-3333-3333-333333333333'), 'focus');
select pg_temp.as_user('22222222-2222-2222-2222-222222222222');
select p.username, c.contributed, c.minutes from public.group_contributions(:'group_id', current_date - 3, current_date + 1) c
  join public.public_profiles p on p.id = c.user_id order by p.username;
select public.mark_group_day_complete(:'group_id') as complete_after;
select public.mark_group_day_complete(:'group_id') as complete_again;
reset role;
select count(*) filter (where kind = 'streak') as streak_notifications,
       count(*) filter (where kind = 'nudge') as nudge_notifications from public.notifications;
select payload->>'event' as event from public.group_messages where kind = 'system' order by created_at;

-- Last owner cannot leave while others remain; owner hands over, then can.
select pg_temp.as_user('11111111-1111-1111-1111-111111111111');
select pg_temp.expect_error(format($$delete from public.group_members where group_id = %L and user_id = auth.uid()$$, :'group_id'), 'last_owner');
select public.set_member_role(:'group_id', '22222222-2222-2222-2222-222222222222', 'owner');
delete from public.group_members where group_id = :'group_id' and user_id = auth.uid();
select count(*) as alya_sees_group_after_leaving from public.groups;
reset role;

-- Notification preferences: Raka turns chat off; Nadia's next message does not notify him.
select pg_temp.as_user('22222222-2222-2222-2222-222222222222');
insert into public.notification_preferences (chat) values (false);
update public.notifications set read_at = now();
reset role;
select pg_temp.as_user('33333333-3333-3333-3333-333333333333');
insert into public.group_messages (group_id, sender_id, kind, body) values (:'group_id', auth.uid(), 'text', 'hai raka');
select pg_temp.expect_error($$insert into public.notifications (recipient_id, kind) values (auth.uid(), 'chat')$$, 'permission denied');
reset role;
select count(*) as raka_unread_chat from public.notifications where recipient_id = '22222222-2222-2222-2222-222222222222' and kind = 'chat' and read_at is null;

-- Owner deletes the group: everything group-scoped goes with it.
select pg_temp.as_user('22222222-2222-2222-2222-222222222222');
delete from public.groups where id = :'group_id';
reset role;
select (select count(*) from public.group_members) as members_left, (select count(*) from public.group_messages) as messages_left;
select 'ALL CHECKS PASSED' as result;
