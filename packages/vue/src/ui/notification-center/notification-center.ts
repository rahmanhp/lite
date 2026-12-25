import type { VNodeChild } from "vue";

export const LABELS = {
  title: "Notifications",
  /** The name of the bell. */
  none: "Notifications",
  unread: "Notifications, {count} unread",
  isUnread: "Unread",
  filter: "Show",
  all: "All",
  onlyUnread: "Unread",
  markAll: "Mark all as read",
  empty: "No notifications",
  emptyText: "New ones show up here.",
  caughtUp: "You're all caught up",
  caughtUpText: "There is nothing left to read.",
};

export type NotificationEntry = {
  id: string;
  title: VNodeChild;
  description?: VNodeChild;
  /** When it came in, as people read it: "5 min ago". */
  time?: string;
  /** An Avatar or an icon, 32px. */
  media?: VNodeChild;
  unread?: boolean;
  /** Buttons under the text, such as Accept and Decline. */
  actions?: VNodeChild;
};
