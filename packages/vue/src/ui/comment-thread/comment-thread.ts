import { h } from "vue";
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

/** The names after an @ stand out, as in the field they were written in. */
export function withMentions(text: string, people: PickablePerson[]) {
  const names = [...new Set(people.map((person) => person.name))]
    .sort((a, b) => b.length - a.length)
    .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (names.length === 0) return text;
  return text
    .split(new RegExp(`(@(?:${names.join("|")}))`))
    .map((part, i) => (i % 2 ? h("span", { key: i, class: "font-medium text-link" }, [part]) : part));
}
