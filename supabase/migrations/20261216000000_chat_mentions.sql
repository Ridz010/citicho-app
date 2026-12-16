-- CitiCho: tagging members in the group chat (@nama and @semua).
--
-- Run after 20261214130000_group_task_edits.sql, in the Supabase SQL Editor.
--
-- A text or announcement message may carry, in its payload:
--   mentions: ["<user id>", ...]   members tagged one by one
--   mention_all: true              every member of the group ("tag semua")
-- The client is not trusted with either: before a message is stored, the
-- list is cut down to people who are members of that group right now (never
-- the sender, never anyone outside the group), so a tag can only reach the
-- members it is meant for. A tagged member gets their own notification
-- instead of the collapsed "new chat" one.

-- ---------------------------------------------------------------------------
-- Notifications: a new kind, switched with the chat preference
-- ---------------------------------------------------------------------------

alter table public.notifications drop constraint if exists notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check check (kind in (
  'friend_request', 'friend_accepted', 'group_invite', 'member_joined',
  'chat', 'announcement', 'progress', 'nudge', 'streak', 'group_task', 'mention'
));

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
      when 'mention' then chat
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
-- Tags are checked before the message is stored
-- ---------------------------------------------------------------------------

create or replace function public.clean_message_mentions()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  wanted jsonb := new.payload -> 'mentions';
  everyone boolean := (new.payload -> 'mention_all') = 'true'::jsonb;
  kept jsonb := '[]'::jsonb;
begin
  new.payload := new.payload - 'mentions' - 'mention_all';
  if new.kind not in ('text', 'announcement') then
    return new;
  end if;
  if everyone then
    new.payload := new.payload || '{"mention_all": true}'::jsonb;
  end if;
  if jsonb_typeof(wanted) = 'array' then
    select coalesce(jsonb_agg(m.user_id::text order by m.user_id), '[]'::jsonb)
      into kept
      from public.group_members m
      where m.group_id = new.group_id
        and m.user_id is distinct from new.sender_id
        and m.user_id::text in (select value from jsonb_array_elements_text(wanted) limit 50);
    if jsonb_array_length(kept) > 0 then
      new.payload := new.payload || jsonb_build_object('mentions', kept);
    end if;
  end if;
  return new;
end;
$$;

create trigger group_messages_clean_mentions
  before insert on public.group_messages
  for each row execute function public.clean_message_mentions();

-- ---------------------------------------------------------------------------
-- Notifications for a new message: tagged members get "mention"
-- ---------------------------------------------------------------------------

create or replace function public.on_message_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  kind text := case new.kind when 'text' then 'chat' when 'announcement' then 'announcement' when 'progress' then 'progress' end;
  everyone boolean := (new.payload -> 'mention_all') = 'true'::jsonb;
  tagged jsonb := coalesce(new.payload -> 'mentions', '[]'::jsonb);
  member record;
begin
  if kind is null then
    return new;
  end if;
  for member in select m.user_id from public.group_members m where m.group_id = new.group_id loop
    if new.kind in ('text', 'announcement') and (everyone or tagged ? member.user_id::text) then
      perform public.notify(member.user_id, 'mention', new.group_id, new.sender_id,
        jsonb_build_object('message_id', new.id, 'preview', left(new.body, 120), 'all', everyone));
    else
      perform public.notify(member.user_id, kind, new.group_id, new.sender_id,
        jsonb_build_object('message_id', new.id, 'preview', left(new.body, 120)));
    end if;
  end loop;
  return new;
end;
$$;
