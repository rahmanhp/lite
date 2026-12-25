"use client";

import { ArrowCounterClockwiseStrokeIcon, CheckCircleStrokeIcon, DotsThreeHorizontalStrokeIcon } from "@liteds/icons-react";
import { useId, useRef, useState, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu";
import { IconButton } from "./icon-button";
import { fill } from "./input-utils";
import { MentionInput } from "./mention-input";
import { PersonAvatar, type PickablePerson } from "./people-picker";
import { ReactionBar, type Reaction } from "./reaction-bar";

const LABELS = {
  thread: "Comments",
  reply: "Reply",
  placeholder: "Write a reply. Use @ to mention someone.",
  send: "Send",
  save: "Save",
  cancel: "Cancel",
  edit: "Edit",
  remove: "Delete",
  edited: "Edited",
  actions: "Actions for the comment of {name}",
  editField: "Edit your comment",
  resolve: "Resolve",
  reopen: "Open again",
  resolved: "Resolved",
  more: "Show {count} more replies",
  oneMore: "Show 1 more reply",
};

export type ThreadComment = {
  id: string;
  author: PickablePerson;
  text: string;
  /** As people read it: "2 hours ago". */
  time: string;
  /** The same moment for machines. */
  dateTime?: string;
  edited?: boolean;
  /** Written by the person who looks: it can be edited and deleted. */
  mine?: boolean;
  reactions?: Reaction[];
};

export type CommentThreadProps = Omit<ComponentProps<"section">, "children"> & {
  /** The first comment and its replies, oldest first. */
  comments: ThreadComment[];
  /** The person who writes, next to the reply field. */
  me?: PickablePerson;
  /** People to mention with @. */
  people?: PickablePerson[];
  /** The part of the page the comment is about, quoted on top. */
  quote?: string;
  resolved?: boolean;
  /** Replies in the middle fold away when there are more than this. */
  maxReplies?: number;
  /** Without it, nobody can reply. `mentioned` has the ids of the people in the text. */
  onReply?: (text: string, mentioned: string[]) => void;
  onEdit?: (id: string, text: string) => void;
  onDelete?: (id: string) => void;
  onReact?: (id: string, reactions: Reaction[]) => void;
  onResolvedChange?: (resolved: boolean) => void;
  labels?: Partial<typeof LABELS>;
};

/** A talk about one thing on the page: the first comment, the replies, and a way to close it when it is settled. */
export function CommentThread({
  comments,
  me,
  people = [],
  quote,
  resolved = false,
  maxReplies = 4,
  onReply,
  onEdit,
  onDelete,
  onReact,
  onResolvedChange,
  labels,
  className,
  ...props
}: CommentThreadProps) {
  const l = { ...LABELS, ...labels };
  const id = useId();
  const [all, setAll] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [mentioned, setMentioned] = useState<string[]>([]);
  const form = useRef<HTMLFormElement>(null);
  const [first, ...replies] = comments;
  // The newest replies stay: the middle folds away.
  const hidden = all || replies.length <= maxReplies ? 0 : replies.length - Math.max(1, maxReplies - 1);
  const known = [...people, ...comments.map((comment) => comment.author)];

  const send = () => {
    if (!text.trim()) return;
    onReply?.(text.trim(), mentioned);
    setText("");
    setMentioned([]);
    form.current?.querySelector("textarea")?.focus();
  };
  const row = (comment: ThreadComment | undefined) =>
    comment && (
      <li key={comment.id} className="group/comment flex animate-message-in gap-2.5">
        <PersonAvatar person={comment.author} className="size-8 text-caption font-semibold" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex min-h-7 items-center gap-2">
            <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
              <span className="text-small font-semibold text-fg">{comment.author.name}</span>
              <span className="text-caption text-fg-muted">
                <time dateTime={comment.dateTime}>{comment.time}</time>
                {comment.edited && ` · ${l.edited}`}
              </span>
            </span>
            {comment.mine && (onEdit || onDelete) && editing !== comment.id && (
              <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                  <IconButton size="sm" aria-label={fill(l.actions, { name: comment.author.name })} className="ml-auto size-7 text-fg-muted">
                    <DotsThreeHorizontalStrokeIcon aria-hidden="true" />
                  </IconButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-32">
                  {onEdit && <DropdownMenuItem onSelect={() => setEditing(comment.id)}>{l.edit}</DropdownMenuItem>}
                  {onDelete && (
                    <DropdownMenuItem tone="danger" onSelect={() => onDelete(comment.id)}>
                      {l.remove}
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
          {editing === comment.id ? (
            <EditForm
              text={comment.text}
              people={people}
              l={l}
              onCancel={() => setEditing(null)}
              onSave={(next) => {
                setEditing(null);
                if (next !== comment.text) onEdit?.(comment.id, next);
              }}
            />
          ) : (
            <p className="text-small wrap-anywhere whitespace-pre-wrap text-fg">{withMentions(comment.text, known)}</p>
          )}
          {(comment.reactions?.length || onReact) && (
            <ReactionBar value={comment.reactions ?? []} canAdd={onReact !== undefined} onValueChange={(next) => onReact?.(comment.id, next)} className="mt-1" />
          )}
        </div>
      </li>
    );

  return (
    <section data-slot="comment-thread" aria-label={l.thread} className={cn("flex w-full flex-col gap-4 rounded-lg border border-line bg-bg p-4 text-left", className)} {...props}>
      {(quote || resolved || onResolvedChange) && (
        <div className="flex items-start gap-2">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            {quote && <blockquote className="border-l-2 border-warning py-1 pl-3 text-small text-fg-muted">{quote}</blockquote>}
            {resolved && (
              <span className="flex h-8 animate-fade-in items-center gap-1.5 text-small font-medium text-success">
                <CheckCircleStrokeIcon aria-hidden="true" className="size-4" />
                {l.resolved}
              </span>
            )}
          </div>
          {onResolvedChange && (
            <Button size="sm" variant="ghost" onClick={() => onResolvedChange(!resolved)} className="text-fg-muted">
              {resolved ? <ArrowCounterClockwiseStrokeIcon aria-hidden="true" /> : <CheckCircleStrokeIcon aria-hidden="true" />}
              {resolved ? l.reopen : l.resolve}
            </Button>
          )}
        </div>
      )}
      <ul role="list" className="flex flex-col gap-4">
        {row(first)}
        {hidden > 0 && (
          <li>
            <Button size="sm" variant="ghost" onClick={() => setAll(true)} className="ml-8 text-link">
              {hidden === 1 ? l.oneMore : fill(l.more, { count: hidden })}
            </Button>
          </li>
        )}
        {replies.slice(hidden).map(row)}
      </ul>
      {onReply && !resolved && (
        <form
          ref={form}
          onSubmit={(event) => {
            event.preventDefault();
            send();
          }}
          className="flex gap-2.5 border-t border-line pt-4"
        >
          {me && <PersonAvatar person={me} className="mt-0.5 size-8 text-caption font-semibold" />}
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <MentionInput
              id={`${id}-reply`}
              aria-label={l.reply}
              placeholder={l.placeholder}
              rows={1}
              people={people}
              value={text}
              onValueChange={(next, ids) => {
                setText(next);
                setMentioned(ids);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                  event.preventDefault();
                  send();
                }
              }}
            />
            {text.trim() && (
              <div className="flex animate-fade-in justify-end">
                <Button type="submit" size="sm">
                  {l.send}
                </Button>
              </div>
            )}
          </div>
        </form>
      )}
    </section>
  );
}

function EditForm({ text, people, l, onSave, onCancel }: { text: string; people: PickablePerson[]; l: typeof LABELS; onSave: (text: string) => void; onCancel: () => void }) {
  const [draft, setDraft] = useState(text);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (draft.trim()) onSave(draft.trim());
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.defaultPrevented) onCancel();
      }}
      className="flex flex-col gap-2"
    >
      <MentionInput aria-label={l.editField} autoFocus rows={2} people={people} value={draft} onValueChange={setDraft} />
      <div className="flex justify-end gap-2">
        <Button size="sm" variant="ghost" onClick={onCancel}>
          {l.cancel}
        </Button>
        <Button type="submit" size="sm" disabled={!draft.trim()}>
          {l.save}
        </Button>
      </div>
    </form>
  );
}

/** The names after an @ stand out, as in the field they were written in. */
function withMentions(text: string, people: PickablePerson[]) {
  const names = [...new Set(people.map((person) => person.name))].sort((a, b) => b.length - a.length).map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (names.length === 0) return text;
  return text.split(new RegExp(`(@(?:${names.join("|")}))`)).map((part, i) =>
    i % 2 ? (
      <span key={i} className="font-medium text-link">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
