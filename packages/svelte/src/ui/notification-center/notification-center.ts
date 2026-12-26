import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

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
  title: RenderNode;
  description?: RenderNode;
  /** When it came in, as people read it: "5 min ago". */
  time?: string;
  /** An Avatar or an icon, 32px. */
  media?: RenderNode;
  unread?: boolean;
  /** Buttons under the text, such as Accept and Decline. */
  actions?: RenderNode;
};

export type NotificationListProps = Omit<HTMLAttributes<HTMLDivElement>, "children" | "onselect"> & {
  items: readonly NotificationEntry[];
  /** Called when people open one. Mark it as read here. */
  onSelect?: (id: string) => void;
  onMarkAllRead?: () => void;
  /** A link or a button at the bottom, such as "See all". */
  footer?: RenderNode;
  labels?: Partial<typeof LABELS>;
};

export type NotificationCenterProps = Omit<NotificationListProps, "class"> & {
  align?: "start" | "center" | "end";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Classes of the bell. */
  class?: string;
};
