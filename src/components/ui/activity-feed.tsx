"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { toneSoft, type DataTone } from "./data-utils";
import { fill } from "./input-utils";
import { PersonAvatar, type PickablePerson } from "./people-picker";

const LABELS = { feed: "Activity", more: "Show {count} more", unread: "New", empty: "Nothing has happened yet" };

export type ActivityItem = {
  id: string;
  /** Who did it. Left out for things that happen by themselves: then the icon stands alone. */
  person?: PickablePerson;
  /** What happened, after the name: "moved the launch to Friday". */
  action: ReactNode;
  /** As people read it: "9:41 AM". */
  time: string;
  dateTime?: string;
  /** Items with the same day sit under one heading: "Today". */
  day?: string;
  /** The kind of thing that happened, in a corner of the picture. */
  icon?: ReactNode;
  tone?: DataTone;
  /** More under the line, such as the comment that was written. */
  detail?: ReactNode;
  unread?: boolean;
};

export type ActivityFeedProps = Omit<ComponentProps<"div">, "children"> & {
  /** Newest first. */
  items: ActivityItem[];
  /** Items shown at first; a button shows more. */
  pageSize?: number;
  labels?: Partial<typeof LABELS>;
};

/** What people did, newest first and by day. New items come in at the top. */
export function ActivityFeed({ items, pageSize = 10, labels, className, ...props }: ActivityFeedProps) {
  const l = { ...LABELS, ...labels };
  const [shown, setShown] = useState(pageSize);
  const groups: { day?: string; items: ActivityItem[] }[] = [];
  for (const item of items.slice(0, shown)) {
    const last = groups[groups.length - 1];
    if (last && last.day === item.day) last.items.push(item);
    else groups.push({ day: item.day, items: [item] });
  }
  return (
    <div data-slot="activity-feed" role="group" aria-label={l.feed} className={cn("flex w-full flex-col gap-5 text-left", className)} {...props}>
      {items.length === 0 && <p className="py-10 text-center text-small text-fg-muted">{l.empty}</p>}
      {groups.map((group, g) => (
        <div key={group.day ?? g} className="flex flex-col gap-3">
          {group.day && <h4 className="text-caption font-semibold text-fg-muted">{group.day}</h4>}
          <ul role="list" className="flex flex-col">
            {group.items.map((item) => (
              <li key={item.id} className="group/activity flex animate-message-in gap-3">
                <span className="flex shrink-0 flex-col items-center">
                  <span className="relative flex">
                    {item.person ? (
                      <PersonAvatar person={item.person} className="size-8 text-caption font-semibold" />
                    ) : (
                      <span className={cn("flex size-8 items-center justify-center rounded-full [&_svg]:size-4", toneSoft[item.tone ?? "neutral"])}>{item.icon}</span>
                    )}
                    {item.person && item.icon && (
                      <span className={cn("absolute -right-1.5 -bottom-1.5 flex size-4 items-center justify-center rounded-full ring-2 ring-bg [&_svg]:size-2.5", toneSoft[item.tone ?? "neutral"])}>{item.icon}</span>
                    )}
                  </span>
                  <span aria-hidden="true" className="my-1.5 w-px flex-1 bg-line group-last/activity:hidden" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-2 pt-1.5 pb-5 group-last/activity:pb-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="min-w-0 text-small wrap-anywhere text-fg-muted [&_a]:font-medium [&_a]:text-fg [&_a]:hover:underline [&_strong]:font-medium [&_strong]:text-fg">
                      {item.person && <strong>{item.person.name} </strong>}
                      {item.action}
                    </p>
                    <span className="flex shrink-0 items-center gap-1.5 text-caption text-fg-muted">
                      <time dateTime={item.dateTime}>{item.time}</time>
                      {item.unread && (
                        <span className="size-2 rounded-full bg-primary">
                          <span className="sr-only">{l.unread}</span>
                        </span>
                      )}
                    </span>
                  </div>
                  {item.detail && <div className="rounded-md border border-line bg-surface px-3 py-2 text-small text-fg">{item.detail}</div>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {items.length > shown && (
        <Button size="sm" variant="secondary" onClick={() => setShown(shown + pageSize)} className="self-center">
          {fill(l.more, { count: Math.min(pageSize, items.length - shown) })}
        </Button>
      )}
    </div>
  );
}
