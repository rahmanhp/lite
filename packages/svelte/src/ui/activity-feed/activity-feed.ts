import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";
import type { DataTone } from "../data-utils";
import type { PickablePerson } from "../people-picker";

export const LABELS = { feed: "Activity", more: "Show {count} more", unread: "New", empty: "Nothing has happened yet" };

export type ActivityItem = {
  id: string;
  /** Who did it. Left out for things that happen by themselves: then the icon stands alone. */
  person?: PickablePerson;
  /** What happened, after the name: "moved the launch to Friday". */
  action: RenderNode;
  /** As people read it: "9:41 AM". */
  time: string;
  dateTime?: string;
  /** Items with the same day sit under one heading: "Today". */
  day?: string;
  /** The kind of thing that happened, in a corner of the picture. */
  icon?: RenderNode;
  tone?: DataTone;
  /** More under the line, such as the comment that was written. */
  detail?: RenderNode;
  unread?: boolean;
};

export type ActivityFeedProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** Newest first. */
  items: ActivityItem[];
  /** Items shown at first; a button shows more. */
  pageSize?: number;
  labels?: Partial<typeof LABELS>;
};
