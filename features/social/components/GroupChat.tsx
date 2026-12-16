"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useTransition } from "react";
import {
  PiArrowBendUpLeftBold,
  PiAtBold,
  PiCheckCircleBold,
  PiFireBold,
  PiLockSimpleBold,
  PiMegaphoneBold,
  PiPaperPlaneTiltBold,
  PiSmileyBold,
  PiTimerBold,
  PiUsersThreeBold,
  PiXBold,
} from "react-icons/pi";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatDayMonth, formatHours } from "@/features/planner/content";
import { useLanguage, type Language } from "@/lib/preferences";
import type { Json } from "@/lib/supabase/database.types";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { loadMessages, sendMessage, shareProgressCard, toggleReaction } from "../actions";
import { socialContent, socialError } from "../content";
import type { GroupMemberInfo } from "../domain/group";
import { mentionAllKeyword, mentionsInText, readMentions, splitMentions } from "../domain/mentions";
import type { PersonRef } from "../server/repository";
import type { ChatMessage, ChatPage, ReplyPreview } from "../server/queries";
import { groupTaskContent } from "../task-content";
import { socialUxContent } from "../ux-content";
import { FriendAvatar } from "./illustrations";
import { fieldClass, formatTime } from "./shared";

const emojis = ["👍", "🔥", "💪", "🎉", "❤️", "😂"] as const;
const pollMs = 15_000;

type Connection = "connecting" | "live" | "offline";

/** The caller's own numbers for the share panel; nothing is shared at 0. */
export interface MyProgress {
  todayMinutes: number;
  sessions: number;
  streak: number;
  best: number;
}

const allWords = [mentionAllKeyword.id, mentionAllKeyword.en];

function record(payload: Json): Record<string, Json | undefined> {
  return payload && typeof payload === "object" && !Array.isArray(payload) ? payload : {};
}

/**
 * Group chat. New messages and reactions arrive through Supabase Realtime,
 * which applies the same RLS as every query; if Realtime is not reachable
 * the chat polls the latest page instead, so it keeps working either way.
 * Sending always goes through a Server Action that validates the message.
 */
export default function GroupChat({
  groupId,
  initial,
  members,
  meId,
  isOwner,
  progress,
}: {
  groupId: string;
  initial: ChatPage;
  members: GroupMemberInfo[];
  meId: string;
  isOwner: boolean;
  progress: MyProgress;
}) {
  const language = useLanguage();
  const content = socialContent[language].chat;
  const [messages, setMessages] = useState<ChatMessage[]>(initial.messages);
  const [people, setPeople] = useState<Record<string, PersonRef>>(() => ({
    ...initial.people,
    ...Object.fromEntries(members.map((member) => [member.userId, { id: member.userId, username: member.username, displayName: member.displayName }])),
  }));
  const [replies, setReplies] = useState<Record<string, ReplyPreview>>(initial.replies);
  const [hasMore, setHasMore] = useState(initial.hasMore);
  const [connection, setConnection] = useState<Connection>("connecting");
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [body, setBody] = useState("");
  const [announce, setAnnounce] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [caret, setCaret] = useState(0);
  const ux = socialUxContent[language];
  const others = members.filter((member) => member.userId !== meId);
  const [sending, startSending] = useTransition();
  const [loadingOlder, startLoadingOlder] = useTransition();
  const listRef = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);
  const inputId = useId();

  const merge = useCallback((page: ChatPage) => {
    setPeople((current) => ({ ...page.people, ...current }));
    setReplies((current) => ({ ...current, ...page.replies }));
    setMessages((current) => {
      const byId = new Map(current.map((message) => [message.id, message]));
      for (const message of page.messages) byId.set(message.id, message);
      return [...byId.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    });
  }, []);
  const peopleRef = useRef(people);
  useEffect(() => {
    peopleRef.current = people;
  }, [people]);

  // Realtime: messages and reactions of this group only (filtered, and RLS-checked by Supabase).
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    const channel = supabase
      .channel(`group-chat-${groupId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "group_messages", filter: `group_id=eq.${groupId}` },
        (payload) => {
          const row = payload.new as {
            id: string;
            kind: ChatMessage["kind"];
            body: string;
            payload: Json;
            sender_id: string | null;
            reply_to: string | null;
            created_at: string;
          };
          setMessages((current) =>
            current.some((message) => message.id === row.id)
              ? current
              : [
                  ...current,
                  {
                    id: row.id,
                    kind: row.kind,
                    body: row.body,
                    payload: row.payload,
                    senderId: row.sender_id,
                    replyTo: row.reply_to,
                    createdAt: row.created_at,
                    reactions: {},
                  },
                ],
          );
          const named = row.sender_id ?? (typeof record(row.payload).user_id === "string" ? String(record(row.payload).user_id) : null);
          // Someone new (just joined): read the page again to learn their name.
          if (named && !peopleRef.current[named]) {
            void loadMessages({ groupId }).then((result) => {
              if (result.ok && result.data) merge(result.data);
            });
          }
        },
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "message_reactions", filter: `group_id=eq.${groupId}` },
        (payload) => {
          const row = payload.new as { message_id: string; user_id: string; emoji: string };
          setMessages((current) => current.map((message) => (message.id === row.message_id ? withReaction(message, row.emoji, row.user_id, true) : message)));
        },
      )
      .on("postgres_changes", { event: "DELETE", schema: "public", table: "message_reactions" }, (payload) => {
        const row = payload.old as { message_id?: string; user_id?: string; emoji?: string };
        if (!row.message_id || !row.user_id || !row.emoji) return;
        setMessages((current) =>
          current.map((message) => (message.id === row.message_id ? withReaction(message, row.emoji!, row.user_id!, false) : message)),
        );
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED") setConnection("live");
        else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") setConnection("offline");
      });
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [groupId, merge]);

  // Without Realtime, poll the latest page so the chat still moves.
  useEffect(() => {
    if (connection === "live") return;
    const timer = window.setInterval(async () => {
      const result = await loadMessages({ groupId });
      if (result.ok && result.data) merge(result.data);
    }, pollMs);
    return () => window.clearInterval(timer);
  }, [connection, groupId, merge]);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (list && stickToBottom.current) list.scrollTop = list.scrollHeight;
  }, [messages]);

  function onScroll() {
    const list = listRef.current;
    if (!list) return;
    stickToBottom.current = list.scrollHeight - list.scrollTop - list.clientHeight < 80;
  }

  function loadOlder() {
    const oldest = messages[0]?.createdAt;
    if (!oldest) return;
    startLoadingOlder(async () => {
      const list = listRef.current;
      const before = list?.scrollHeight ?? 0;
      const result = await loadMessages({ groupId, before: oldest });
      if (!result.ok || !result.data) return void toast.error(socialError(language, result.ok ? "save_failed" : result.code));
      stickToBottom.current = false;
      merge(result.data);
      setHasMore(result.data.hasMore);
      requestAnimationFrame(() => {
        if (list) list.scrollTop = list.scrollHeight - before;
      });
    });
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const text = body.trim();
    if (!text) return;
    // Any "@Name" of another member counts, picked from the list or typed by
    // hand; only tags still in the text are sent, and the server keeps members only.
    const tags = mentionsInText(text, new Map(others.map((member) => [member.userId, member.displayName])), allWords);
    startSending(async () => {
      const result = await sendMessage({
        groupId,
        body: text,
        replyTo: replyTo?.id ?? null,
        announcement: announce && isOwner,
        mentions: tags.ids,
        mentionAll: tags.all,
      });
      if (!result.ok || !result.data) return void toast.error(socialError(language, result.ok ? "save_failed" : result.code));
      const { id, payload: sentPayload } = result.data;
      stickToBottom.current = true;
      setMessages((current) =>
        current.some((message) => message.id === id)
          ? current
          : [
              ...current,
              {
                id,
                kind: announce && isOwner ? "announcement" : "text",
                body: text,
                payload: sentPayload,
                senderId: meId,
                replyTo: replyTo?.id ?? null,
                createdAt: new Date().toISOString(),
                reactions: {},
              },
            ],
      );
      setBody("");
      setReplyTo(null);
      setAnnounce(false);
    });
  }

  /** Puts "@Name " at the caret, replacing an "@part" being typed there. */
  function insertTag(name: string) {
    const field = textareaRef.current;
    const caret = field?.selectionStart ?? body.length;
    const before = body.slice(0, caret);
    const typed = before.match(/(^|\s)@[\p{L}\p{N}_]*$/u);
    const start = typed ? caret - typed[0].trimStart().length : caret;
    const spacer = start > 0 && !/\s/.test(body[start - 1] ?? "") ? " " : "";
    const next = `${body.slice(0, start)}${spacer}@${name} ${body.slice(caret)}`;
    setBody(next.slice(0, 2000));
    setCaret(start + spacer.length + name.length + 2);
    requestAnimationFrame(() => {
      const position = start + spacer.length + name.length + 2;
      field?.focus();
      field?.setSelectionRange(position, position);
    });
  }

  // "@ra" typed right before the caret opens the picker filtered by "ra".
  const typedMatch = body.slice(0, caret).match(/(^|\s)@([\p{L}\p{N}_]*)$/u);
  const typedTag = typedMatch ? typedMatch[2].toLowerCase() : null;

  function react(message: ChatMessage, emoji: string) {
    const on = !(message.reactions[emoji] ?? []).includes(meId);
    setMessages((current) => current.map((item) => (item.id === message.id ? withReaction(item, emoji, meId, on) : item)));
    void toggleReaction({ groupId, messageId: message.id, emoji, on }).then((result) => {
      if (result.ok) return;
      toast.error(socialError(language, result.code));
      setMessages((current) => current.map((item) => (item.id === message.id ? withReaction(item, emoji, meId, !on) : item)));
    });
  }

  const nameOf = (userId: string | null) =>
    userId === meId ? socialContent[language].you : (userId && people[userId]?.displayName) || socialContent[language].someone;
  const memberIndex = (userId: string | null) => Math.max(0, members.findIndex((member) => member.userId === userId));

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <section className="paper-sheet grid gap-3" data-focus aria-labelledby="chat-title">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="chat-title" className="sheet-title">
            {content.title}
          </h2>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground" aria-live="polite">
            <span
              aria-hidden
              className={cn("size-2 rounded-full ring-2 ring-foreground", connection === "live" ? "bg-comfortable" : "bg-secondary")}
            />
            {connection === "live" ? content.live : content.offline}
          </span>
        </div>

        <div
          ref={listRef}
          onScroll={onScroll}
          role="log"
          aria-live="polite"
          aria-label={content.title}
          className="grid h-[min(60vh,36rem)] content-start gap-3 overflow-y-auto rounded-sm border-2 border-foreground bg-background p-3"
        >
          {hasMore && (
            <Button type="button" variant="outline" size="sm" className="min-h-11 justify-self-center" disabled={loadingOlder} onClick={loadOlder}>
              {loadingOlder ? content.loadingOlder : content.loadOlder}
            </Button>
          )}
          {messages.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">{content.empty}</p>}
          {messages.map((message, index) => {
            const previous = messages[index - 1];
            const showDay = !previous || previous.createdAt.slice(0, 10) !== message.createdAt.slice(0, 10);
            return (
              <div key={message.id} className="grid gap-3">
                {showDay && (
                  <p className="justify-self-center rounded-full border-2 border-foreground bg-surface px-3 py-0.5 text-xs font-bold">
                    {formatDayMonth(message.createdAt.slice(0, 10), language)}
                  </p>
                )}
                <MessageItem
                  message={message}
                  mine={message.senderId === meId}
                  name={nameOf(message.senderId)}
                  avatarIndex={memberIndex(message.senderId)}
                  reply={message.replyTo ? (messages.find((item) => item.id === message.replyTo) ?? replies[message.replyTo] ?? null) : null}
                  nameOf={nameOf}
                  language={language}
                  onReply={() => setReplyTo(message)}
                  onReact={(emoji) => react(message, emoji)}
                  meId={meId}
                  people={people}
                />
              </div>
            );
          })}
        </div>

        <form onSubmit={submit} className="grid gap-2">
          {replyTo && (
            <div className="flex items-center justify-between gap-2 rounded-sm border-2 border-dashed border-foreground px-3 py-1.5 text-xs">
              <span className="min-w-0 truncate">
                <span className="font-extrabold">{content.replyingTo(nameOf(replyTo.senderId))}</span> · {replyTo.body}
              </span>
              <button type="button" aria-label={content.cancelReply} className="inline-grid size-8 place-items-center" onClick={() => setReplyTo(null)}>
                <PiXBold aria-hidden />
              </button>
            </div>
          )}
          <label htmlFor={inputId} className="sr-only">
            {content.placeholder}
          </label>
          <div className="flex items-end gap-2">
            <textarea
              ref={textareaRef}
              id={inputId}
              value={body}
              maxLength={2000}
              rows={2}
              placeholder={content.placeholder}
              onChange={(event) => {
                setBody(event.target.value);
                setCaret(event.target.selectionStart);
              }}
              onSelect={(event) => setCaret(event.currentTarget.selectionStart)}
              onKeyDown={(event) => {
                if (event.key === "Escape" && typedTag !== null) {
                  // Closes the picker without losing the text.
                  event.preventDefault();
                  setCaret(0);
                  return;
                }
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              className={`${fieldClass} min-h-11 flex-1 resize-y py-2`}
            />
            <MentionPicker
              members={others}
              typed={typedTag}
              language={language}
              onPick={(name) => insertTag(name)}
              indexOf={(userId) => memberIndex(userId)}
            />
            <Button type="submit" className="min-h-11" disabled={sending || !body.trim()}>
              <PiPaperPlaneTiltBold aria-hidden />
              {sending ? content.sending : content.send}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">{ux.mentions.hint}</p>
          {isOwner && (
            <label className="inline-flex min-h-11 items-center gap-2 text-sm font-bold">
              <input type="checkbox" checked={announce} onChange={(event) => setAnnounce(event.target.checked)} className="size-4 accent-foreground" />
              <PiMegaphoneBold aria-hidden />
              {content.announcement}
            </label>
          )}
        </form>
      </section>

      <ShareProgress groupId={groupId} language={language} progress={progress} />
    </div>
  );
}

function withReaction(message: ChatMessage, emoji: string, userId: string, on: boolean): ChatMessage {
  const current = message.reactions[emoji] ?? [];
  const next = on ? (current.includes(userId) ? current : [...current, userId]) : current.filter((id) => id !== userId);
  const reactions = { ...message.reactions, [emoji]: next };
  if (next.length === 0) delete reactions[emoji];
  return { ...message, reactions };
}

function MessageItem({
  message,
  mine,
  name,
  avatarIndex,
  reply,
  nameOf,
  language,
  onReply,
  onReact,
  meId,
  people,
}: {
  message: ChatMessage;
  mine: boolean;
  name: string;
  avatarIndex: number;
  reply: Pick<ChatMessage, "senderId" | "body" | "kind"> | null;
  nameOf: (userId: string | null) => string;
  language: Language;
  onReply: () => void;
  onReact: (emoji: string) => void;
  meId: string;
  people: Record<string, PersonRef>;
}) {
  const content = socialContent[language].chat;
  const ux = socialUxContent[language].mentions;
  const payload = record(message.payload);
  const tags = readMentions(message.payload);
  const taggedMe = !mine && (tags.all || tags.ids.includes(meId));
  const tagNames = [
    ...tags.ids.map((userId) => people[userId]?.displayName ?? ""),
    ...(tags.all ? allWords : []),
  ];

  if (message.kind === "system") {
    const event = String(payload.event ?? "");
    const who = nameOf(typeof payload.user_id === "string" ? payload.user_id : null);
    const day = typeof payload.day === "string" ? formatDayMonth(payload.day, language) : "";
    const text =
      event === "created"
        ? content.system.created(who)
        : event === "joined"
          ? content.system.joined(who)
          : event === "left"
            ? content.system.left(who)
            : event === "day_complete"
              ? content.system.day_complete(day)
              : event === "repaired"
                ? content.system.repaired(who, day)
                : taskSystemLine(event, who, payload, language);
    if (!text) return null;
    return <p className="justify-self-center text-center text-xs font-semibold text-muted-foreground">{text} · {formatTime(message.createdAt, language)}</p>;
  }

  return (
    <article className={cn("grid max-w-[85%] gap-1", mine ? "justify-self-end" : "justify-self-start")}>
      <header className={cn("flex items-center gap-2 text-xs", mine && "flex-row-reverse")}>
        <FriendAvatar name={name} index={avatarIndex} me={mine} size="sm" />
        <span className="font-extrabold">{name}</span>
        <time dateTime={message.createdAt} className="text-muted-foreground">
          {formatTime(message.createdAt, language)}
        </time>
      </header>

      <div
        className={cn(
          "grid gap-1.5 rounded-sm border-2 border-foreground px-3 py-2 text-sm",
          message.kind === "announcement" && "bg-secondary shadow-control",
          message.kind === "progress" && "bg-[color-mix(in_srgb,var(--comfortable)_30%,var(--surface))]",
          message.kind === "text" && (mine ? "bg-accent" : "bg-surface"),
          taggedMe && "ring-4 ring-secondary",
        )}
      >
        {taggedMe && (
          <p className="inline-flex items-center gap-1 text-xs font-extrabold">
            <PiAtBold aria-hidden />
            {ux.youWereTagged}
          </p>
        )}
        {reply && (
          <p className="truncate border-l-4 border-foreground pl-2 text-xs text-muted-foreground">
            <span className="font-bold">{nameOf(reply.senderId)}</span> · {reply.body || content.progress.label}
          </p>
        )}
        {message.kind === "announcement" && (
          <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase">
            <PiMegaphoneBold aria-hidden />
            {content.announcementLabel}
          </p>
        )}
        {message.kind === "progress" && <ProgressCard payload={payload} language={language} />}
        {message.body && (
          <p className="break-words whitespace-pre-wrap">
            {splitMentions(message.body, tagNames).map((part, index) =>
              part.tag ? (
                <mark key={index} className="rounded-[0.2rem] bg-secondary px-0.5 font-extrabold text-foreground">
                  {part.text}
                </mark>
              ) : (
                <span key={index}>{part.text}</span>
              ),
            )}
          </p>
        )}
      </div>

      <div className={cn("flex flex-wrap items-center gap-1.5", mine && "justify-end")}>
        {Object.entries(message.reactions).map(([emoji, userIds]) => (
          <button
            key={emoji}
            type="button"
            onClick={() => onReact(emoji)}
            aria-pressed={userIds.includes(meId)}
            aria-label={content.reactionsLabel(emoji, userIds.map(nameOf).join(", "))}
            className={cn(
              "inline-flex min-h-8 items-center gap-1 rounded-full border-2 border-foreground px-2 text-xs font-bold",
              userIds.includes(meId) ? "bg-secondary" : "bg-surface",
            )}
          >
            <span aria-hidden>{emoji}</span>
            <span className="tabular-nums">{userIds.length}</span>
          </button>
        ))}
        <details className="relative">
          <summary className="inline-grid size-8 cursor-pointer list-none place-items-center rounded-full hover:bg-accent" aria-label={content.react}>
            <PiSmileyBold aria-hidden />
          </summary>
          <div className={cn("absolute z-10 mt-1 flex gap-1 rounded-sm border-2 border-foreground bg-surface p-1 shadow-control", mine ? "right-0" : "left-0")}>
            {emojis.map((emoji) => (
              <button
                key={emoji}
                type="button"
                className="inline-grid size-9 place-items-center rounded-sm text-lg hover:bg-accent"
                onClick={(event) => {
                  onReact(emoji);
                  event.currentTarget.closest("details")?.removeAttribute("open");
                }}
              >
                {emoji}
              </button>
            ))}
          </div>
        </details>
        <button type="button" onClick={onReply} className="inline-flex min-h-8 items-center gap-1 rounded-full px-2 text-xs font-bold hover:bg-accent">
          <PiArrowBendUpLeftBold aria-hidden />
          {content.reply}
        </button>
      </div>
    </article>
  );
}

/** A progress message: one big number, what it is, and a small icon, easy to read at a glance. */
function ProgressCard({ payload, language }: { payload: Record<string, Json | undefined>; language: Language }) {
  const card = socialUxContent[language].card;
  const minutes = typeof payload.minutes === "number" ? payload.minutes : 0;
  const finished = payload.finished === true;
  const sessions = typeof payload.sessions === "number" ? payload.sessions : 0;

  let icon = <PiTimerBold aria-hidden className="size-6" />;
  let label = card.today;
  let value = formatHours(minutes, language);
  let detail: string | null = null;
  if (payload.source === "focus") {
    label = card.focus;
    detail = finished ? card.finishedTask : null;
  } else if (payload.source === "installment") {
    icon = <PiCheckCircleBold aria-hidden className="size-6" />;
    label = card.installment;
    detail = finished ? card.finishedTask : null;
  } else if (payload.source === "summary") {
    // Cards sent before sharing at 0 was blocked: no bare "0 j".
    if (minutes <= 0) value = card.noneYet;
    detail = sessions ? card.sessions(sessions) : null;
  } else if (payload.source === "achievement") {
    icon = <PiFireBold aria-hidden className="size-6" />;
    label = card.streak;
    value = `${Number(payload.streak ?? 0)} ${card.days}`;
    detail = card.best(Number(payload.best ?? 0));
  } else {
    return null;
  }

  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-sm border-2 border-foreground bg-surface px-3 py-2 shadow-control">
      <span className="grid size-11 place-items-center rounded-full border-2 border-foreground bg-comfortable">{icon}</span>
      <span className="grid min-w-0">
        <span className="text-[0.7rem] font-extrabold tracking-wide uppercase">{label}</span>
        <span className="font-heading text-2xl leading-tight tabular-nums">{value}</span>
        {detail && <span className="text-xs font-bold text-muted-foreground">{detail}</span>}
      </span>
    </div>
  );
}

function ShareProgress({ groupId, language, progress }: { groupId: string; language: Language; progress: MyProgress }) {
  const content = socialContent[language].chat;
  const copy = socialUxContent[language].share;
  const [pending, startTransition] = useTransition();
  const [sending, setSending] = useState<"today" | "streak" | null>(null);

  function share(kind: "today" | "streak") {
    setSending(kind);
    startTransition(async () => {
      const result = await shareProgressCard({ groupId, kind });
      setSending(null);
      if (result.ok) toast.success(content.shared);
      else toast.error(socialError(language, result.code));
    });
  }

  const options = [
    {
      kind: "today" as const,
      label: copy.todayLabel,
      ready: progress.todayMinutes > 0,
      value: copy.todayValue(formatHours(progress.todayMinutes, language), progress.sessions),
      empty: copy.todayEmpty,
      icon: <PiTimerBold aria-hidden className="size-5" />,
    },
    {
      kind: "streak" as const,
      label: copy.streakLabel,
      ready: progress.streak > 0,
      value: copy.streakValue(progress.streak),
      empty: copy.streakEmpty,
      icon: <PiFireBold aria-hidden className="size-5" />,
    },
  ];

  return (
    <section className="paper-plain grid gap-3" aria-labelledby="share-progress-title">
      <h2 id="share-progress-title" className="sheet-title">
        {copy.title}
      </h2>
      <p className="text-sm text-muted-foreground">{copy.intro}</p>
      <ul className="grid gap-3">
        {options.map((option) => {
          const hintId = `share-${option.kind}-hint`;
          return (
            <li
              key={option.kind}
              className={cn(
                "grid gap-2 rounded-sm border-2 p-3",
                option.ready ? "border-foreground bg-surface" : "border-dashed border-input",
              )}
            >
              <p className="flex items-center gap-2 text-sm font-extrabold">
                {option.icon}
                {option.label}
              </p>
              {option.ready ? (
                <p className="font-heading text-xl leading-tight">{option.value}</p>
              ) : (
                <p id={hintId} className="text-sm text-muted-foreground">
                  {option.empty}
                </p>
              )}
              <Button
                type="button"
                variant={option.ready ? "secondary" : "outline"}
                className="min-h-11 justify-self-start"
                disabled={pending || !option.ready}
                aria-describedby={option.ready ? undefined : hintId}
                onClick={() => share(option.kind)}
              >
                <PiPaperPlaneTiltBold aria-hidden />
                {sending === option.kind ? copy.sending : copy.send}
              </Button>
            </li>
          );
        })}
      </ul>
      <p className="flex items-start gap-2 text-xs text-muted-foreground">
        <PiLockSimpleBold aria-hidden className="mt-0.5 shrink-0" />
        {copy.privacy}
      </p>
    </section>
  );
}

/** The Tag button: "@semua" first, then every other member. */
function MentionPicker({
  members,
  typed,
  language,
  onPick,
  indexOf,
}: {
  members: GroupMemberInfo[];
  typed: string | null;
  language: Language;
  onPick: (name: string, userId: string | null) => void;
  indexOf: (userId: string) => number;
}) {
  const copy = socialUxContent[language].mentions;
  const [open, setOpen] = useState(false);
  const listId = useId();
  const shown = typed !== null || open;
  const filter = typed ?? "";
  const matches = members.filter(
    (member) =>
      member.displayName.toLowerCase().includes(filter) || member.username.toLowerCase().startsWith(filter),
  );
  const showAll = copy.allWord.startsWith(filter) || copy.all.toLowerCase().includes(filter) || filter === "";

  return (
    <div className="relative">
      <Button
        type="button"
        variant="outline"
        className="min-h-11"
        aria-expanded={shown}
        aria-controls={listId}
        onClick={() => setOpen((value) => !value)}
      >
        <PiAtBold aria-hidden />
        {copy.button}
      </Button>
      {shown && (
        <div
          id={listId}
          role="listbox"
          aria-label={copy.pickerTitle}
          className="absolute right-0 bottom-full z-20 mb-2 grid w-64 gap-1 rounded-sm border-2 border-foreground bg-surface p-1.5 shadow-control"
        >
          <p className="px-2 pt-1 text-xs font-extrabold uppercase">{copy.pickerTitle}</p>
          {members.length === 0 && <p className="px-2 py-1 text-sm text-muted-foreground">{copy.noOthers}</p>}
          {members.length > 0 && showAll && (
            <button
              type="button"
              role="option"
              aria-selected={false}
              className="grid min-h-11 grid-cols-[auto_minmax(0,1fr)] items-center gap-2 rounded-sm px-2 text-left hover:bg-accent focus-visible:bg-accent"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                onPick(copy.allWord, null);
                setOpen(false);
              }}
            >
              <span className="grid size-8 place-items-center rounded-full border-2 border-foreground bg-secondary">
                <PiUsersThreeBold aria-hidden />
              </span>
              <span className="grid min-w-0">
                <span className="truncate text-sm font-extrabold">
                  {copy.all} <span className="font-bold text-muted-foreground">@{copy.allWord}</span>
                </span>
                <span className="truncate text-xs text-muted-foreground">{copy.allHint}</span>
              </span>
            </button>
          )}
          {matches.map((member) => (
            <button
              key={member.userId}
              type="button"
              role="option"
              aria-selected={false}
              className="grid min-h-11 grid-cols-[auto_minmax(0,1fr)] items-center gap-2 rounded-sm px-2 text-left hover:bg-accent focus-visible:bg-accent"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                onPick(member.displayName, member.userId);
                setOpen(false);
              }}
            >
              <FriendAvatar name={member.displayName} index={indexOf(member.userId)} size="sm" />
              <span className="grid min-w-0">
                <span className="truncate text-sm font-bold">{member.displayName}</span>
                <span className="truncate text-xs text-muted-foreground">@{member.username}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Chat lines for Tugas Kelompok events (written by database triggers). */
function taskSystemLine(event: string, who: string, payload: Record<string, unknown>, language: Language): string {
  const lines = groupTaskContent[language].system;
  const text = (key: string) => (typeof payload[key] === "string" ? (payload[key] as string) : "");
  switch (event) {
    case "task_created":
      return lines.task_created(who, text("task"), typeof payload.parts === "number" ? payload.parts : 1);
    case "part_claimed":
      return lines.part_claimed(who, text("part"), text("task"));
    case "part_released":
      return lines.part_released(who, text("part"), text("task"));
    case "part_done":
      return lines.part_done(who, text("part"), text("task"));
    case "task_done":
      return lines.task_done(text("task"));
    case "task_updated":
      return lines.task_updated(who, text("task"));
    default:
      return "";
  }
}
