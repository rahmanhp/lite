"use client";

import { BellStrokeIcon, CheckStrokeIcon } from "@liteds/icons-react";
import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { iconButtonVariants } from "./icon-button";
import { fill } from "./input-utils";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

const LABELS = {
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
  title: ReactNode;
  description?: ReactNode;
  /** When it came in, as people read it: "5 min ago". */
  time?: string;
  /** An Avatar or an icon, 32px. */
  media?: ReactNode;
  unread?: boolean;
  /** Buttons under the text, such as Accept and Decline. */
  actions?: ReactNode;
};

export type NotificationListProps = Omit<ComponentProps<"div">, "children" | "onSelect"> & {
  items: readonly NotificationEntry[];
  /** Called when people open one. Mark it as read here. */
  onSelect?: (id: string) => void;
  onMarkAllRead?: () => void;
  /** A link or a button at the bottom, such as "See all". */
  footer?: ReactNode;
  labels?: Partial<typeof LABELS>;
};

/** The list itself, for a page or a panel of your own. */
export function NotificationList({ items, onSelect, onMarkAllRead, footer, labels, className, ...props }: NotificationListProps) {
  const l = { ...LABELS, ...labels };
  const [filter, setFilter] = useState("all");
  const count = items.filter((item) => item.unread).length;
  const shown = filter === "all" ? items : items.filter((item) => item.unread);
  return (
    <div data-slot="notification-list" className={cn("flex min-h-0 w-full flex-col text-left", className)} {...props}>
      <div className="flex flex-col gap-3 border-b border-line p-4">
        <div className="flex min-h-8 items-center justify-between gap-2">
          <p className="text-body font-medium text-fg">{l.title}</p>
          {onMarkAllRead && count > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2 text-caption font-medium text-link transition-colors hover:bg-muted"
            >
              <CheckStrokeIcon aria-hidden="true" className="size-3.5" />
              {l.markAll}
            </button>
          )}
        </div>
        <ToggleGroup type="single" size="sm" aria-label={l.filter} value={filter} onValueChange={(next) => next && setFilter(next)} className="flex w-full">
          <ToggleGroupItem value="all" className="flex-1">
            {l.all}
          </ToggleGroupItem>
          <ToggleGroupItem value="unread" className="flex-1">
            {l.onlyUnread}
            {count > 0 && <span className="text-caption text-fg-muted tabular-nums">{count}</span>}
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      {shown.length === 0 ? (
        <div className="flex flex-col items-center gap-1 px-6 py-10 text-center">
          <span aria-hidden="true" className="mb-2 flex size-10 items-center justify-center rounded-full bg-muted text-fg-muted">
            {items.length > 0 ? <CheckStrokeIcon className="size-5" /> : <BellStrokeIcon className="size-5" />}
          </span>
          <p className="text-small font-medium text-fg">{items.length > 0 ? l.caughtUp : l.empty}</p>
          <p className="text-caption text-fg-muted">{items.length > 0 ? l.caughtUpText : l.emptyText}</p>
        </div>
      ) : (
        <ul className="min-h-0 flex-1 divide-y divide-line overflow-y-auto">
          {shown.map((item) => {
            const text = (
              <>
                <span className="text-small text-fg">
                  {item.unread && <span className="sr-only">{l.isUnread}: </span>}
                  <span className={cn(item.unread && "font-medium")}>{item.title}</span>
                </span>
                {item.description && <span className="line-clamp-2 text-caption text-fg-muted">{item.description}</span>}
                {item.time && <span className="text-caption text-fg-muted">{item.time}</span>}
              </>
            );
            return (
              <li key={item.id} className="relative flex gap-3 px-4 py-3 transition-colors has-[[data-notification]:hover]:bg-surface">
                {item.media && (
                  <span aria-hidden="true" className="shrink-0">
                    {item.media}
                  </span>
                )}
                <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
                  {onSelect ? (
                    <button
                      type="button"
                      data-notification=""
                      onClick={() => onSelect(item.id)}
                      // The whole row is the target; buttons in `actions` lie above it.
                      className="flex w-full cursor-pointer flex-col gap-0.5 text-left outline-none after:absolute after:inset-0 focus-visible:after:rounded-sm focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring"
                    >
                      {text}
                    </button>
                  ) : (
                    <div className="flex w-full flex-col gap-0.5">{text}</div>
                  )}
                  {item.actions && <div className="relative z-10 flex flex-wrap gap-2">{item.actions}</div>}
                </div>
                <span aria-hidden="true" className={cn("mt-1.5 size-2 shrink-0 rounded-full", item.unread && "bg-primary")} />
              </li>
            );
          })}
        </ul>
      )}
      {footer && <div className="flex justify-center border-t border-line p-2">{footer}</div>}
    </div>
  );
}

export type NotificationCenterProps = Omit<NotificationListProps, "className"> & {
  align?: "start" | "center" | "end";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Classes of the bell. */
  className?: string;
};

/** A bell with the number of unread messages. It opens the list. */
export function NotificationCenter({ align = "end", open, onOpenChange, className, ...props }: NotificationCenterProps) {
  const l = { ...LABELS, ...props.labels };
  const count = props.items.filter((item) => item.unread).length;
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger
        data-slot="notification-center"
        aria-label={count > 0 ? fill(l.unread, { count }) : l.none}
        className={cn(iconButtonVariants({ variant: "ghost" }), "relative", className)}
      >
        <BellStrokeIcon aria-hidden="true" />
        {count > 0 && (
          <span
            key={count}
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 animate-spring-in items-center justify-center rounded-full bg-danger-solid px-1 text-caption-xs font-medium text-primary-fg ring-2 ring-bg"
          >
            {count > 99 ? "99+" : count}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent
        align={align}
        aria-label={l.title}
        collisionPadding={16}
        className="max-h-[min(32rem,var(--radix-popover-content-available-height))] w-96 max-w-[calc(100vw-2rem)] gap-0 overflow-hidden p-0"
      >
        <NotificationList {...props} />
      </PopoverContent>
    </Popover>
  );
}
