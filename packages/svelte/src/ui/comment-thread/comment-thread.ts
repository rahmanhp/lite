import type { HTMLAttributes } from "svelte/elements";
import type { PickablePerson } from "../people-picker";
import type { Reaction } from "../reaction-bar";

export const LABELS = {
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

export type CommentThreadProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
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

/** The text in parts: every second one is a name after an @, which stands out as in the field it was written in. */
export function withMentions(text: string, people: PickablePerson[]) {
  const names = [...new Set(people.map((person) => person.name))]
    .sort((a, b) => b.length - a.length)
    .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (names.length === 0) return [text];
  return text.split(new RegExp(`(@(?:${names.join("|")}))`));
}
