-- Tags in the group chat (@nama, @semua), in the database itself. Run after
-- the migrations. Three members and one outsider; stops at the first failure.
\set ON_ERROR_STOP 1

insert into auth.users (id, email, raw_user_meta_data) values
  ('a1111111-1111-1111-1111-111111111111', 'eka@x.test', '{"username":"eka"}'),
  ('a2222222-2222-2222-2222-222222222222', 'fajar@x.test', '{"username":"fajar"}'),
  ('a3333333-3333-3333-3333-333333333333', 'gita@x.test', '{"username":"gita"}'),
  ('a4444444-4444-4444-4444-444444444444', 'hadi@x.test', '{"username":"hadi"}');

create or replace function pg_temp.as_user(p uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claim.sub', p::text, false);
  execute 'set role authenticated';
end $$;
create or replace function pg_temp.check(p_ok boolean, p_what text) returns text language plpgsql as $$
begin
  if p_ok is not true then
    raise exception 'CHECK FAILED: %', p_what;
  end if;
  return 'ok: ' || p_what;
end $$;

-- Eka owns a group; Fajar and Gita join. Hadi stays outside.
select pg_temp.as_user('a1111111-1111-1111-1111-111111111111');
select public.create_group('Tim Tag', '') as group_id \gset
reset role;
select public.join_group_as(:'group_id', 'a2222222-2222-2222-2222-222222222222', 'private');
select public.join_group_as(:'group_id', 'a3333333-3333-3333-3333-333333333333', 'private');
delete from public.notifications;

-- One tag: kept for the member, the outsider and the sender are dropped.
select pg_temp.as_user('a1111111-1111-1111-1111-111111111111');
insert into public.group_messages (group_id, sender_id, kind, body, payload)
  values (:'group_id', 'a1111111-1111-1111-1111-111111111111', 'text', 'hai @Fajar',
    jsonb_build_object('mentions', jsonb_build_array(
      'a2222222-2222-2222-2222-222222222222', 'a4444444-4444-4444-4444-444444444444', 'a1111111-1111-1111-1111-111111111111')))
  returning id as m1 \gset
reset role;
select pg_temp.check(
  (select payload -> 'mentions' = '["a2222222-2222-2222-2222-222222222222"]'::jsonb and not payload ? 'mention_all'
     from public.group_messages where id = :'m1'),
  'tags are cut down to members other than the sender');
select pg_temp.check(
  (select count(*) = 1 from public.notifications where recipient_id = 'a2222222-2222-2222-2222-222222222222' and kind = 'mention'),
  'the tagged member gets a mention notification');
select pg_temp.check(
  (select count(*) = 1 from public.notifications where recipient_id = 'a3333333-3333-3333-3333-333333333333' and kind = 'chat'),
  'an untagged member gets the usual chat notification');
select pg_temp.check(
  (select count(*) = 0 from public.notifications where recipient_id = 'a4444444-4444-4444-4444-444444444444'),
  'the outsider is never notified');

-- Tag all: every member but the sender gets a mention.
delete from public.notifications;
select pg_temp.as_user('a2222222-2222-2222-2222-222222222222');
insert into public.group_messages (group_id, sender_id, kind, body, payload)
  values (:'group_id', 'a2222222-2222-2222-2222-222222222222', 'text', '@semua rapat', '{"mention_all": true}')
  returning id as m2 \gset
reset role;
select pg_temp.check(
  (select (payload -> 'mention_all') = 'true'::jsonb from public.group_messages where id = :'m2'),
  'tag all is kept on a text message');
select pg_temp.check(
  (select count(*) = 2 and count(*) filter (where kind = 'mention') = 2 from public.notifications),
  'tag all reaches the two other members, as mentions');
select pg_temp.check(
  (select count(*) = 0 from public.notifications where recipient_id = 'a2222222-2222-2222-2222-222222222222'),
  'the sender is not notified about their own tag');

-- Anything but exactly true, or a progress card, carries no tags.
select pg_temp.as_user('a3333333-3333-3333-3333-333333333333');
insert into public.group_messages (group_id, sender_id, kind, body, payload)
  values (:'group_id', 'a3333333-3333-3333-3333-333333333333', 'text', 'halo', '{"mention_all": "yes", "mentions": "a1111111-1111-1111-1111-111111111111"}')
  returning id as m3 \gset
insert into public.group_messages (group_id, sender_id, kind, body, payload)
  values (:'group_id', 'a3333333-3333-3333-3333-333333333333', 'progress', '', '{"source": "summary", "minutes": 60, "mention_all": true}')
  returning id as m4 \gset
reset role;
select pg_temp.check(
  (select payload = '{}'::jsonb from public.group_messages where id = :'m3'),
  'malformed tags are removed');
select pg_temp.check(
  (select payload = '{"source": "summary", "minutes": 60}'::jsonb from public.group_messages where id = :'m4'),
  'progress cards cannot tag anyone');

-- The chat switch also silences mentions.
delete from public.notifications;
insert into public.notification_preferences (user_id, chat) values ('a3333333-3333-3333-3333-333333333333', false);
select pg_temp.as_user('a1111111-1111-1111-1111-111111111111');
insert into public.group_messages (group_id, sender_id, kind, body, payload)
  values (:'group_id', 'a1111111-1111-1111-1111-111111111111', 'text', '@semua', '{"mention_all": true}');
reset role;
select pg_temp.check(
  (select count(*) = 0 from public.notifications where recipient_id = 'a3333333-3333-3333-3333-333333333333'),
  'a member with chat notifications off gets no mention either');

-- Deleting notifications: only one's own, never someone else's.
delete from public.notifications;
delete from public.notification_preferences;
select pg_temp.as_user('a1111111-1111-1111-1111-111111111111');
insert into public.group_messages (group_id, sender_id, kind, body, payload)
  values (:'group_id', 'a1111111-1111-1111-1111-111111111111', 'text', '@semua lagi', '{"mention_all": true}');
reset role;
select pg_temp.as_user('a2222222-2222-2222-2222-222222222222');
delete from public.notifications where recipient_id = 'a3333333-3333-3333-3333-333333333333';
reset role;
select pg_temp.check(
  (select count(*) = 1 from public.notifications where recipient_id = 'a3333333-3333-3333-3333-333333333333'),
  'a member cannot delete another member''s notifications');
select pg_temp.as_user('a2222222-2222-2222-2222-222222222222');
delete from public.notifications;
reset role;
select pg_temp.check(
  (select count(*) = 0 from public.notifications where recipient_id = 'a2222222-2222-2222-2222-222222222222')
    and (select count(*) = 1 from public.notifications where recipient_id = 'a3333333-3333-3333-3333-333333333333'),
  'delete all removes only the caller''s own notifications');

select 'ALL MENTION CHECKS PASSED';
