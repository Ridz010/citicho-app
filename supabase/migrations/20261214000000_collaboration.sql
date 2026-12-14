-- CitiCho: collaboration between real accounts.
--
-- Run after 20261212000000_roadmap_focus_and_assistant.sql, in the Supabase
-- SQL Editor. Personal tables keep their owner-only policies; nothing here
-- lets one account read another account's tasks, notes or schedule. What a
-- group member may see of another member goes through the security-definer
-- functions below, which check membership and the member's sharing setting.
--
-- Replaces the simulated-friend tables of an earlier draft, if they were run.

drop table if exists public.streak_nudges, public.streak_repairs, public.streak_circle_members,
  public.streak_circles, public.study_friends cascade;

-- ---------------------------------------------------------------------------
-- Public profile: the only part of an account other people can look up.
-- ---------------------------------------------------------------------------

create table public.public_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
  display_name text not null check (char_length(btrim(display_name)) between 1 and 60),
  created_at timestamptz not null default now()
);

alter table public.public_profiles enable row level security;
create policy "public_profiles: signed-in users read" on public.public_profiles
  for select to authenticated using (true);
create policy "public_profiles: owner updates" on public.public_profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
-- Only the username is edited here; the display name follows profiles.
revoke update on public.public_profiles from authenticated;
grant update (username) on public.public_profiles to authenticated;

create or replace function public.make_username(p_seed text)
returns text
language plpgsql
set search_path = ''
as $$
declare
  base text;
  candidate text;
  n integer := 0;
begin
  base := left(regexp_replace(lower(coalesce(p_seed, '')), '[^a-z0-9_]', '', 'g'), 14);
  if char_length(base) < 3 then
    base := 'user' || base;
  end if;
  candidate := base;
  while exists (select 1 from public.public_profiles where username = candidate) loop
    n := n + 1;
    candidate := base || '_' || n::text;
  end loop;
  return candidate;
end;
$$;

create or replace function public.sync_public_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  wanted text;
  email_name text;
begin
  if tg_op = 'INSERT' then
    select lower(u.raw_user_meta_data ->> 'username'), split_part(u.email, '@', 1)
      into wanted, email_name
      from auth.users u where u.id = new.id;
    if wanted is null
      or wanted !~ '^[a-z0-9_]{3,20}$'
      or exists (select 1 from public.public_profiles where username = wanted) then
      wanted := public.make_username(coalesce(email_name, new.display_name));
    end if;
    insert into public.public_profiles (id, username, display_name)
      values (new.id, wanted, new.display_name)
      on conflict (id) do nothing;
  elsif new.display_name is distinct from old.display_name then
    update public.public_profiles set display_name = new.display_name where id = new.id;
  end if;
  return new;
end;
$$;

create trigger profiles_sync_public
  after insert or update of display_name on public.profiles
  for each row execute function public.sync_public_profile();

-- Accounts made before this migration get a username from their email.
do $$
declare
  row record;
begin
  for row in
    select p.id, p.display_name, split_part(u.email, '@', 1) as email_name
    from public.profiles p join auth.users u on u.id = p.id
    where not exists (select 1 from public.public_profiles pp where pp.id = p.id)
  loop
    insert into public.public_profiles (id, username, display_name)
      values (row.id, public.make_username(row.email_name), row.display_name);
  end loop;
end;
$$;

-- The person's "today", in their own time zone.
create or replace function public.user_today(p_user uuid)
returns date
language sql
stable
security definer
set search_path = ''
as $$
  select (now() at time zone coalesce((select time_zone from public.profiles where id = p_user), 'Asia/Jakarta'))::date;
$$;

-- ---------------------------------------------------------------------------
-- Friendships
-- ---------------------------------------------------------------------------

create table public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  addressee_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  check (requester_id <> addressee_id)
);

-- One row per pair, whoever asked first.
create unique index friendships_pair_idx
  on public.friendships (least(requester_id, addressee_id), greatest(requester_id, addressee_id));
create index friendships_addressee_idx on public.friendships (addressee_id, status);

alter table public.friendships enable row level security;
create policy "friendships: both sides read" on public.friendships
  for select to authenticated using ((select auth.uid()) in (requester_id, addressee_id));
create policy "friendships: requester asks" on public.friendships
  for insert to authenticated with check ((select auth.uid()) = requester_id and status = 'pending');
create policy "friendships: addressee answers" on public.friendships
  for update to authenticated
  using ((select auth.uid()) = addressee_id and status = 'pending')
  with check ((select auth.uid()) = addressee_id and status in ('accepted', 'declined'));
create policy "friendships: either side removes" on public.friendships
  for delete to authenticated using ((select auth.uid()) in (requester_id, addressee_id));

create or replace function public.are_friends(p_a uuid, p_b uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.friendships
    where status = 'accepted'
      and least(requester_id, addressee_id) = least(p_a, p_b)
      and greatest(requester_id, addressee_id) = greatest(p_a, p_b)
  );
$$;

-- ---------------------------------------------------------------------------
-- Groups and members
-- ---------------------------------------------------------------------------

create table public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 40),
  description text not null default '' check (char_length(description) <= 200),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.group_members (
  group_id uuid not null references public.groups (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  joined_on date not null,
  -- What the other members may see of this person's workload. Private by default.
  workload_sharing text not null default 'private' check (workload_sharing in ('private', 'basic', 'detailed')),
  -- Post a progress card in this group after each focus session or installment. Off by default.
  auto_share_progress boolean not null default false,
  primary key (group_id, user_id)
);

create index group_members_user_idx on public.group_members (user_id);

create or replace function public.is_group_member(p_group uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.group_members where group_id = p_group and user_id = (select auth.uid()));
$$;

create or replace function public.is_group_owner(p_group uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.group_members where group_id = p_group and user_id = (select auth.uid()) and role = 'owner'
  );
$$;

alter table public.groups enable row level security;
alter table public.group_members enable row level security;

create policy "groups: members read" on public.groups
  for select to authenticated using (public.is_group_member(id));
create policy "groups: owners update" on public.groups
  for update to authenticated using (public.is_group_owner(id)) with check (public.is_group_owner(id));
create policy "groups: owners delete" on public.groups
  for delete to authenticated using (public.is_group_owner(id));
-- Groups are created through create_group(), which also adds the owner.
revoke insert on public.groups from authenticated;
revoke update on public.groups from authenticated;
grant update (name, description) on public.groups to authenticated;

create policy "group_members: members read" on public.group_members
  for select to authenticated using (public.is_group_member(group_id));
create policy "group_members: own settings" on public.group_members
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "group_members: leave or owner removes" on public.group_members
  for delete to authenticated using ((select auth.uid()) = user_id or public.is_group_owner(group_id));
-- Members change only their own sharing settings; roles go through set_member_role().
revoke insert, update on public.group_members from authenticated;
grant update (workload_sharing, auto_share_progress) on public.group_members to authenticated;

-- A group keeps at least one owner while it has members.
create or replace function public.guard_last_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    if old.role = 'owner'
      and exists (select 1 from public.groups where id = old.group_id)
      and exists (select 1 from auth.users where id = old.user_id)
      and exists (select 1 from public.group_members where group_id = old.group_id and user_id <> old.user_id)
      and not exists (
        select 1 from public.group_members where group_id = old.group_id and role = 'owner' and user_id <> old.user_id
      ) then
      raise exception 'last_owner';
    end if;
    return old;
  end if;
  if old.role = 'owner' and new.role = 'member'
    and not exists (
      select 1 from public.group_members where group_id = old.group_id and role = 'owner' and user_id <> old.user_id
    ) then
    raise exception 'last_owner';
  end if;
  return new;
end;
$$;

create trigger group_members_guard_owner
  before delete or update of role on public.group_members
  for each row execute function public.guard_last_owner();

create or replace function public.guard_group_size()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.group_members where group_id = new.group_id) >= 12 then
    raise exception 'group_full';
  end if;
  return new;
end;
$$;

create trigger group_members_guard_size
  before insert on public.group_members
  for each row execute function public.guard_group_size();

-- ---------------------------------------------------------------------------
-- Invitations: to a friend who already has an account, or by link.
-- A link stores only the SHA-256 hash of its token.
-- ---------------------------------------------------------------------------

create table public.group_invitations (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups (id) on delete cascade,
  inviter_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  invitee_id uuid references auth.users (id) on delete cascade,
  token_hash text unique check (token_hash ~ '^[0-9a-f]{64}$'),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'revoked')),
  expires_at timestamptz not null default now() + interval '7 days',
  uses integer not null default 0,
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  check ((invitee_id is null) <> (token_hash is null))
);

-- No duplicate open invitation for the same person and group.
create unique index group_invitations_open_idx
  on public.group_invitations (group_id, invitee_id) where status = 'pending' and invitee_id is not null;

alter table public.group_invitations enable row level security;
create policy "group_invitations: invitee and members read" on public.group_invitations
  for select to authenticated
  using ((select auth.uid()) = invitee_id or public.is_group_member(group_id));
create policy "group_invitations: members invite friends, owners make links" on public.group_invitations
  for insert to authenticated with check (
    (select auth.uid()) = inviter_id
    and status = 'pending'
    and uses = 0
    and public.is_group_member(group_id)
    and (
      (invitee_id is not null
        and public.are_friends((select auth.uid()), invitee_id)
        and not exists (select 1 from public.group_members m where m.group_id = group_invitations.group_id and m.user_id = invitee_id))
      or (token_hash is not null and public.is_group_owner(group_id))
    )
  );
create policy "group_invitations: invitee declines" on public.group_invitations
  for update to authenticated
  using ((select auth.uid()) = invitee_id and status = 'pending')
  with check ((select auth.uid()) = invitee_id and status = 'declined');
create policy "group_invitations: owner revokes" on public.group_invitations
  for update to authenticated
  using (public.is_group_owner(group_id) and status = 'pending')
  with check (public.is_group_owner(group_id) and status = 'revoked');
revoke update on public.group_invitations from authenticated;
grant update (status, responded_at) on public.group_invitations to authenticated;

-- ---------------------------------------------------------------------------
-- Chat
-- ---------------------------------------------------------------------------

create table public.group_messages (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups (id) on delete cascade,
  -- Empty for system messages.
  sender_id uuid references auth.users (id) on delete set null,
  kind text not null check (kind in ('text', 'announcement', 'progress', 'system')),
  body text not null default '' check (char_length(body) <= 2000),
  payload jsonb not null default '{}'::jsonb,
  reply_to uuid references public.group_messages (id) on delete set null,
  created_at timestamptz not null default now()
);

create index group_messages_group_time_idx on public.group_messages (group_id, created_at desc);

alter table public.group_messages enable row level security;
create policy "group_messages: members read" on public.group_messages
  for select to authenticated using (public.is_group_member(group_id));
create policy "group_messages: members write" on public.group_messages
  for insert to authenticated with check (
    (select auth.uid()) = sender_id
    and public.is_group_member(group_id)
    and (
      (kind = 'text' and char_length(btrim(body)) between 1 and 2000)
      or (kind = 'announcement' and char_length(btrim(body)) between 1 and 2000 and public.is_group_owner(group_id))
      or (kind = 'progress' and char_length(body) <= 280)
    )
  );
revoke update on public.group_messages from authenticated;

-- A reply must point at a message of the same group.
create or replace function public.guard_message_reply()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.reply_to is not null
    and not exists (select 1 from public.group_messages where id = new.reply_to and group_id = new.group_id) then
    raise exception 'reply_elsewhere';
  end if;
  return new;
end;
$$;

create trigger group_messages_guard_reply
  before insert on public.group_messages
  for each row execute function public.guard_message_reply();

create table public.message_reactions (
  message_id uuid not null references public.group_messages (id) on delete cascade,
  group_id uuid not null references public.groups (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  emoji text not null check (emoji in ('👍', '🔥', '💪', '🎉', '❤️', '😂')),
  created_at timestamptz not null default now(),
  primary key (message_id, user_id, emoji)
);

alter table public.message_reactions enable row level security;
alter table public.message_reactions replica identity full;
create policy "message_reactions: members read" on public.message_reactions
  for select to authenticated using (public.is_group_member(group_id));
create policy "message_reactions: members react" on public.message_reactions
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and public.is_group_member(group_id)
    and exists (select 1 from public.group_messages m where m.id = message_id and m.group_id = message_reactions.group_id)
  );
create policy "message_reactions: own removed" on public.message_reactions
  for delete to authenticated using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- Notifications and preferences
-- ---------------------------------------------------------------------------

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in (
    'friend_request', 'friend_accepted', 'group_invite', 'member_joined',
    'chat', 'announcement', 'progress', 'nudge', 'streak'
  )),
  group_id uuid references public.groups (id) on delete cascade,
  actor_id uuid references auth.users (id) on delete set null,
  payload jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index notifications_recipient_idx on public.notifications (recipient_id, created_at desc);

alter table public.notifications enable row level security;
create policy "notifications: recipient reads" on public.notifications
  for select to authenticated using ((select auth.uid()) = recipient_id);
create policy "notifications: recipient marks read" on public.notifications
  for update to authenticated using ((select auth.uid()) = recipient_id) with check ((select auth.uid()) = recipient_id);
create policy "notifications: recipient deletes" on public.notifications
  for delete to authenticated using ((select auth.uid()) = recipient_id);
-- Rows are written only by the triggers below.
revoke insert, update on public.notifications from authenticated;
grant update (read_at) on public.notifications to authenticated;

create table public.notification_preferences (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  friend_requests boolean not null default true,
  invitations boolean not null default true,
  chat boolean not null default true,
  progress boolean not null default true,
  streak boolean not null default true,
  nudges boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.notification_preferences enable row level security;
create policy "notification_preferences: owner reads" on public.notification_preferences
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "notification_preferences: owner inserts" on public.notification_preferences
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "notification_preferences: owner updates" on public.notification_preferences
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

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

create or replace function public.post_system_message(p_group uuid, p_payload jsonb)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.group_messages (group_id, sender_id, kind, body, payload)
    values (p_group, null, 'system', '', p_payload);
$$;

-- ---------------------------------------------------------------------------
-- Nudges (Senggol Teman). The unique key and the trigger are the rate limit:
-- one nudge per friend per day, three a day, never to someone already done.
-- ---------------------------------------------------------------------------

create table public.nudges (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups (id) on delete cascade,
  sender_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  recipient_id uuid not null references auth.users (id) on delete cascade,
  message_index smallint not null check (message_index between 0 and 9),
  sent_on date not null,
  created_at timestamptz not null default now(),
  unique (sender_id, recipient_id, sent_on),
  check (sender_id <> recipient_id)
);

create index nudges_recipient_idx on public.nudges (recipient_id, created_at desc);

alter table public.nudges enable row level security;
create policy "nudges: both sides read" on public.nudges
  for select to authenticated using ((select auth.uid()) in (sender_id, recipient_id));
create policy "nudges: members nudge members" on public.nudges
  for insert to authenticated with check (
    (select auth.uid()) = sender_id
    and public.is_group_member(group_id)
    and exists (select 1 from public.group_members m where m.group_id = nudges.group_id and m.user_id = recipient_id)
  );

create or replace function public.guard_nudge()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  recipient_today date := public.user_today(new.recipient_id);
  done_minutes integer;
begin
  new.sent_on := public.user_today(new.sender_id);
  if (select count(*) from public.nudges where sender_id = new.sender_id and sent_on = new.sent_on) >= 3 then
    raise exception 'nudge_daily_limit';
  end if;
  select coalesce(sum(minutes), 0) into done_minutes
    from public.progress_logs where owner_id = new.recipient_id and logged_on = recipient_today;
  if done_minutes >= 30 then
    raise exception 'nudge_done';
  end if;
  return new;
end;
$$;

create trigger nudges_guard
  before insert on public.nudges
  for each row execute function public.guard_nudge();

-- ---------------------------------------------------------------------------
-- Group streak: penyelamat days, days marked complete, Wrapped snapshots.
-- ---------------------------------------------------------------------------

create table public.group_streak_repairs (
  group_id uuid not null references public.groups (id) on delete cascade,
  repaired_on date not null,
  repaired_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (group_id, repaired_on)
);

alter table public.group_streak_repairs enable row level security;
create policy "group_streak_repairs: members read" on public.group_streak_repairs
  for select to authenticated using (public.is_group_member(group_id));
create policy "group_streak_repairs: members repair" on public.group_streak_repairs
  for insert to authenticated with check ((select auth.uid()) = repaired_by and public.is_group_member(group_id));

create table public.group_day_marks (
  group_id uuid not null references public.groups (id) on delete cascade,
  day date not null,
  created_at timestamptz not null default now(),
  primary key (group_id, day)
);

alter table public.group_day_marks enable row level security;
create policy "group_day_marks: members read" on public.group_day_marks
  for select to authenticated using (public.is_group_member(group_id));

create table public.group_wrapped (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups (id) on delete cascade,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  period_from date not null,
  period_to date not null,
  data jsonb not null,
  created_at timestamptz not null default now(),
  check (period_to >= period_from and period_to - period_from <= 365)
);

create index group_wrapped_group_idx on public.group_wrapped (group_id, created_at desc);

alter table public.group_wrapped enable row level security;
create policy "group_wrapped: members read" on public.group_wrapped
  for select to authenticated using (public.is_group_member(group_id));
create policy "group_wrapped: members save" on public.group_wrapped
  for insert to authenticated with check ((select auth.uid()) = created_by and public.is_group_member(group_id));
create policy "group_wrapped: creator or owner deletes" on public.group_wrapped
  for delete to authenticated using ((select auth.uid()) = created_by or public.is_group_owner(group_id));

-- ---------------------------------------------------------------------------
-- Functions the app calls (RPC)
-- ---------------------------------------------------------------------------

create or replace function public.create_group(p_name text, p_description text default '')
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  new_id uuid;
begin
  if me is null then
    raise exception 'not_signed_in';
  end if;
  if (select count(*) from public.group_members where user_id = me) >= 10 then
    raise exception 'too_many_groups';
  end if;
  insert into public.groups (name, description, created_by)
    values (btrim(p_name), coalesce(btrim(p_description), ''), me)
    returning id into new_id;
  insert into public.group_members (group_id, user_id, role, joined_on)
    values (new_id, me, 'owner', public.user_today(me));
  perform public.post_system_message(new_id, jsonb_build_object('event', 'created', 'user_id', me));
  return new_id;
end;
$$;

create or replace function public.join_group_as(p_group uuid, p_user uuid, p_sharing text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.group_members where group_id = p_group and user_id = p_user) then
    return;
  end if;
  insert into public.group_members (group_id, user_id, role, joined_on, workload_sharing)
    values (p_group, p_user, 'member', public.user_today(p_user),
      case when p_sharing in ('private', 'basic', 'detailed') then p_sharing else 'private' end);
  perform public.post_system_message(p_group, jsonb_build_object('event', 'joined', 'user_id', p_user));
  perform public.notify(m.user_id, 'member_joined', p_group, p_user, '{}'::jsonb)
    from public.group_members m where m.group_id = p_group and m.role = 'owner';
end;
$$;

create or replace function public.accept_group_invitation(p_invitation uuid, p_sharing text default 'private')
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  invite public.group_invitations;
begin
  select * into invite from public.group_invitations where id = p_invitation for update;
  if invite.id is null or invite.invitee_id is distinct from me then
    raise exception 'invite_not_found';
  end if;
  if invite.status <> 'pending' then
    raise exception 'invite_used';
  end if;
  if invite.expires_at < now() then
    raise exception 'invite_expired';
  end if;
  perform public.join_group_as(invite.group_id, me, p_sharing);
  update public.group_invitations set status = 'accepted', responded_at = now(), uses = uses + 1 where id = invite.id;
  return invite.group_id;
end;
$$;

-- Open invitations to the caller, with the group name they cannot read yet.
create or replace function public.my_group_invitations()
returns table (id uuid, group_id uuid, group_name text, inviter_id uuid, member_count integer, expires_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select i.id, g.id, g.name, i.inviter_id,
    (select count(*)::integer from public.group_members m where m.group_id = g.id),
    i.expires_at
  from public.group_invitations i
  join public.groups g on g.id = i.group_id
  where i.invitee_id = (select auth.uid()) and i.status = 'pending' and i.expires_at > now()
  order by i.created_at desc;
$$;

create or replace function public.preview_group_link(p_token_hash text)
returns table (group_id uuid, group_name text, inviter_name text, member_count integer, state text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  invite public.group_invitations;
begin
  select * into invite from public.group_invitations where token_hash = p_token_hash;
  if invite.id is null then
    return;
  end if;
  return query
    select g.id, g.name, coalesce(p.display_name, ''),
      (select count(*)::integer from public.group_members m where m.group_id = g.id),
      case
        when exists (select 1 from public.group_members m where m.group_id = g.id and m.user_id = auth.uid()) then 'member'
        when invite.status = 'revoked' then 'revoked'
        when invite.expires_at < now() then 'expired'
        else 'open'
      end
    from public.groups g
    left join public.public_profiles p on p.id = invite.inviter_id
    where g.id = invite.group_id;
end;
$$;

create or replace function public.redeem_group_link(p_token_hash text, p_sharing text default 'private')
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  invite public.group_invitations;
begin
  if me is null then
    raise exception 'not_signed_in';
  end if;
  select * into invite from public.group_invitations where token_hash = p_token_hash for update;
  if invite.id is null then
    raise exception 'invite_not_found';
  end if;
  if invite.status = 'revoked' then
    raise exception 'invite_revoked';
  end if;
  if invite.expires_at < now() then
    raise exception 'invite_expired';
  end if;
  if not exists (select 1 from public.group_members where group_id = invite.group_id and user_id = me) then
    perform public.join_group_as(invite.group_id, me, p_sharing);
    update public.group_invitations set uses = uses + 1 where id = invite.id;
  end if;
  return invite.group_id;
end;
$$;

create or replace function public.set_member_role(p_group uuid, p_user uuid, p_role text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_group_owner(p_group) then
    raise exception 'not_owner';
  end if;
  if p_role not in ('owner', 'member') then
    raise exception 'invalid_role';
  end if;
  update public.group_members set role = p_role where group_id = p_group and user_id = p_user;
  if not found then
    raise exception 'not_member';
  end if;
end;
$$;

-- Work days and time zone of each member: needed so a day off never breaks the group streak.
create or replace function public.group_member_calendars(p_group uuid)
returns table (user_id uuid, work_days smallint[], time_zone text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_group_member(p_group) then
    raise exception 'not_member';
  end if;
  return query
    select m.user_id, p.work_days, p.time_zone
    from public.group_members m join public.profiles p on p.id = m.user_id
    where m.group_id = p_group;
end;
$$;

-- Daily contribution of each member, from their own progress log. Whether a
-- member contributed is visible to the group (joining a streak group means
-- taking part in it); minutes and counts only when the member shares their
-- workload (basic or detailed), or for the caller themselves.
create or replace function public.group_contributions(p_group uuid, p_from date, p_to date)
returns table (
  user_id uuid, day date, contributed boolean,
  minutes integer, focus_minutes integer, focus_sessions integer, installments integer
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_group_member(p_group) then
    raise exception 'not_member';
  end if;
  if p_to < p_from or p_to - p_from > 366 then
    raise exception 'invalid_range';
  end if;
  return query
    with daily as (
      select l.owner_id, l.logged_on,
        sum(l.minutes)::integer as net,
        sum(case when l.source = 'focus' then l.minutes else 0 end)::integer as focus,
        count(*) filter (where l.source = 'focus' and l.minutes > 0)::integer as sessions,
        greatest(0, count(*) filter (where l.source = 'installment' and l.minutes > 0)
          - count(*) filter (where l.source = 'installment' and l.minutes < 0))::integer as marked
      from public.progress_logs l
      join public.group_members m on m.user_id = l.owner_id and m.group_id = p_group
      where l.logged_on between p_from and p_to
      group by l.owner_id, l.logged_on
    )
    select d.owner_id, d.logged_on, d.net >= 30,
      case when shares then greatest(d.net, 0) end,
      case when shares then greatest(d.focus, 0) end,
      case when shares then d.sessions end,
      case when shares then d.marked end
    from daily d
    join public.group_members m on m.user_id = d.owner_id and m.group_id = p_group
    cross join lateral (select (m.workload_sharing <> 'private' or m.user_id = auth.uid()) as shares) s;
end;
$$;

-- Marks the day complete once every member has contributed (or has a day
-- off), and tells the group once. Checked here, not trusted from the caller.
create or replace function public.mark_group_day_complete(p_group uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  today date := public.user_today(auth.uid());
  member record;
  done integer;
  any_done boolean := false;
begin
  if not public.is_group_member(p_group) then
    raise exception 'not_member';
  end if;
  if (select count(*) from public.group_members where group_id = p_group) < 2 then
    return false;
  end if;
  for member in
    select m.user_id, m.joined_on, p.work_days
    from public.group_members m join public.profiles p on p.id = m.user_id
    where m.group_id = p_group
  loop
    continue when member.joined_on > today;
    select coalesce(sum(minutes), 0) into done
      from public.progress_logs where owner_id = member.user_id and logged_on = today;
    if done >= 30 then
      any_done := true;
    elsif extract(isodow from today)::smallint = any (member.work_days) then
      return false;
    end if;
  end loop;
  if not any_done then
    return false;
  end if;
  insert into public.group_day_marks (group_id, day) values (p_group, today) on conflict do nothing;
  if not found then
    return true;
  end if;
  perform public.post_system_message(p_group, jsonb_build_object('event', 'day_complete', 'day', today));
  perform public.notify(m.user_id, 'streak', p_group, me, jsonb_build_object('day', today))
    from public.group_members m where m.group_id = p_group;
  return true;
end;
$$;

-- ---------------------------------------------------------------------------
-- Triggers that notify and leave system messages
-- ---------------------------------------------------------------------------

create or replace function public.on_friendship_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.status = 'pending' then
      perform public.notify(new.addressee_id, 'friend_request', null, new.requester_id, '{}'::jsonb);
    end if;
  elsif new.status = 'accepted' and old.status <> 'accepted' then
    perform public.notify(new.requester_id, 'friend_accepted', null, new.addressee_id, '{}'::jsonb);
  end if;
  return new;
end;
$$;

create trigger friendships_notify
  after insert or update of status on public.friendships
  for each row execute function public.on_friendship_change();

create or replace function public.on_invitation_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.invitee_id is not null then
    perform public.notify(new.invitee_id, 'group_invite', new.group_id, new.inviter_id,
      jsonb_build_object('invitation_id', new.id));
  end if;
  return new;
end;
$$;

create trigger group_invitations_notify
  after insert on public.group_invitations
  for each row execute function public.on_invitation_created();

create or replace function public.on_member_left()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.groups where id = old.group_id) then
    perform public.post_system_message(old.group_id, jsonb_build_object('event', 'left', 'user_id', old.user_id));
  end if;
  return old;
end;
$$;

create trigger group_members_left
  after delete on public.group_members
  for each row execute function public.on_member_left();

create or replace function public.on_message_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  kind text := case new.kind when 'text' then 'chat' when 'announcement' then 'announcement' when 'progress' then 'progress' end;
begin
  if kind is null then
    return new;
  end if;
  perform public.notify(m.user_id, kind, new.group_id, new.sender_id,
      jsonb_build_object('message_id', new.id, 'preview', left(new.body, 120)))
    from public.group_members m where m.group_id = new.group_id;
  return new;
end;
$$;

create trigger group_messages_notify
  after insert on public.group_messages
  for each row execute function public.on_message_created();

create or replace function public.on_nudge_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.notify(new.recipient_id, 'nudge', new.group_id, new.sender_id,
    jsonb_build_object('message_index', new.message_index));
  return new;
end;
$$;

create trigger nudges_notify
  after insert on public.nudges
  for each row execute function public.on_nudge_created();

create or replace function public.on_streak_repaired()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.post_system_message(new.group_id,
    jsonb_build_object('event', 'repaired', 'day', new.repaired_on, 'user_id', new.repaired_by));
  return new;
end;
$$;

create trigger group_streak_repairs_notify
  after insert on public.group_streak_repairs
  for each row execute function public.on_streak_repaired();

-- ---------------------------------------------------------------------------
-- Grants, realtime
-- ---------------------------------------------------------------------------

-- Internal helpers are not callable from the browser.
revoke execute on function public.make_username(text), public.notify(uuid, text, uuid, uuid, jsonb),
  public.post_system_message(uuid, jsonb), public.join_group_as(uuid, uuid, text)
  from public, anon, authenticated;
revoke execute on function public.create_group(text, text), public.accept_group_invitation(uuid, text),
  public.preview_group_link(text), public.redeem_group_link(text, text), public.set_member_role(uuid, uuid, text),
  public.group_member_calendars(uuid), public.group_contributions(uuid, date, date),
  public.mark_group_day_complete(uuid), public.my_group_invitations()
  from public, anon;
grant execute on function public.create_group(text, text), public.accept_group_invitation(uuid, text),
  public.preview_group_link(text), public.redeem_group_link(text, text), public.set_member_role(uuid, uuid, text),
  public.group_member_calendars(uuid), public.group_contributions(uuid, date, date),
  public.mark_group_day_complete(uuid), public.my_group_invitations()
  to authenticated;

revoke all on public.public_profiles, public.friendships, public.groups, public.group_members,
  public.group_invitations, public.group_messages, public.message_reactions, public.notifications,
  public.notification_preferences, public.nudges, public.group_streak_repairs, public.group_day_marks,
  public.group_wrapped from anon;

-- Chat, reactions and notifications arrive live (Realtime respects RLS).
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.group_messages, public.message_reactions, public.notifications;
  end if;
end;
$$;
