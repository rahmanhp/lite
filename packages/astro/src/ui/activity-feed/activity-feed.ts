import type { Content } from "@/lib/content";
import type { DataTone } from "../data-utils/data-utils";
import type { PickablePerson } from "../people-picker/people-picker";

export const LABELS = { feed: "Activity", more: "Show {count} more", unread: "New", empty: "Nothing has happened yet" };
export type ActivityItem = {
  id: string;
  /** Who did it. Left out for things that happen by themselves: then the icon stands alone. */
  person?: PickablePerson;
  /** What happened, after the name: "moved the launch to Friday". */
  action: Content;
  /** As people read it: "9:41 AM". */
  time: string;
  dateTime?: string;
  /** Items with the same day sit under one heading: "Today". */
  day?: string;
  /** The kind of thing that happened, in a corner of the picture. */
  icon?: Content;
  tone?: DataTone;
  /** More under the line, such as the comment that was written. */
  detail?: Content;
  unread?: boolean;
};
