"use client";

import { DotsThreeHorizontalStrokeIcon, PlusStrokeIcon } from "@liteds/icons-react";
import { useId, useRef, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "./dropdown-menu";
import { IconButton } from "./icon-button";

const LABELS = {
  conversations: "Conversations",
  new: "New chat",
  today: "Today",
  yesterday: "Yesterday",
  week: "Last 7 days",
  menu: (title: string) => `Options for ${title}`,
  emptyTitle: "No conversations yet",
  emptyText: "Your chats show up here.",
};

export type ConversationItem = {
  id: string;
  title: string;
  /** When it was last used. */
  date: Date | string | number;
};

export type ConversationListProps = Omit<ComponentProps<"nav">, "children"> & {
  items: ConversationItem[];
  /** Id of the open conversation. */
  value?: string;
  onValueChange?: (id: string) => void;
  /** Shows New chat when set. */
  onNew?: () => void;
  /** Rows of the menu of a conversation (DropdownMenuItem): rename, share, delete. */
  menu?: (item: ConversationItem) => ReactNode;
  /** The day that counts as today. */
  now?: Date;
  /** Language of the month names, such as "en-US". */
  locale?: string;
  labels?: Partial<typeof LABELS>;
};

/** Newest first, under Today, Yesterday, Last 7 days, then one group per month. */
function group(items: ConversationItem[], now: Date, locale: string, l: typeof LABELS) {
  const day = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
  const month = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });
  const groups = new Map<string, ConversationItem[]>();
  const sorted = [...items].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  for (const item of sorted) {
    const date = new Date(item.date);
    const age = day(now) - day(date);
    const name = age <= 0 ? l.today : age === 1 ? l.yesterday : age <= 7 ? l.week : month.format(date);
    groups.set(name, [...(groups.get(name) ?? []), item]);
  }
  return [...groups];
}

/**
 * Figma `Web / Conversation List`: earlier conversations by date, with New chat on top. 260px on `surface`, 32px rows;
 * the open one is `muted`. Arrow keys move between rows; the menu of a row shows on hover, on focus and when it is open.
 */
export function ConversationList({
  items,
  value,
  onValueChange,
  onNew,
  menu,
  now,
  locale = "en-US",
  labels,
  className,
  ...props
}: ConversationListProps) {
  const l = { ...LABELS, ...labels };
  const id = useId();
  const root = useRef<HTMLElement>(null);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const rows = [...(root.current?.querySelectorAll<HTMLElement>("[data-slot=conversation-row]") ?? [])];
    const at = rows.indexOf(event.target as HTMLElement);
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: rows.length - 1 }[event.key];
    if (at < 0 || to === undefined) return;
    event.preventDefault();
    rows[to]?.focus();
  };

  return (
    <nav
      ref={root}
      data-slot="conversation-list"
      aria-label={l.conversations}
      onKeyDown={onKeyDown}
      className={cn("flex w-65 max-w-full flex-col gap-2 bg-surface p-2", className)}
      {...props}
    >
      {onNew && (
        <button
          type="button"
          onClick={onNew}
          className="flex h-9 shrink-0 cursor-pointer items-center gap-2.5 rounded-md border border-line bg-bg px-2.5 text-small text-fg transition-colors hover:bg-muted"
        >
          <PlusStrokeIcon aria-hidden="true" className="size-4 shrink-0" />
          {l.new}
        </button>
      )}
      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-1 px-4 py-10 text-center">
          <p className="text-small font-medium text-fg">{l.emptyTitle}</p>
          <p className="text-caption text-fg-muted">{l.emptyText}</p>
        </div>
      ) : (
        group(items, now ?? new Date(), locale, l).map(([name, list], i) => (
          <div key={name} className="flex flex-col gap-0.5">
            <p id={`${id}-${i}`} className="px-2.5 py-1.5 text-caption font-medium text-fg-muted">
              {name}
            </p>
            <ul role="list" aria-labelledby={`${id}-${i}`} className="flex flex-col gap-0.5">
              {list.map((item) => {
                const open = item.id === value;
                return (
                  <li
                    key={item.id}
                    className={cn("group/row relative flex items-center rounded-md transition-colors", open ? "bg-muted" : "hover:bg-muted")}
                  >
                    <button
                      type="button"
                      data-slot="conversation-row"
                      aria-current={open || undefined}
                      onClick={() => onValueChange?.(item.id)}
                      className={cn(
                        "h-8 min-w-0 flex-1 cursor-pointer rounded-md px-2.5 text-left text-small text-fg",
                        open && "font-medium",
                        menu && "pr-9",
                      )}
                    >
                      <span className="block truncate">{item.title}</span>
                    </button>
                    {menu && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <IconButton
                            size="sm"
                            aria-label={l.menu(item.title)}
                            className={cn(
                              "absolute right-1 size-6 rounded-sm text-fg-muted hover:text-fg pointer-coarse:opacity-100",
                              !open &&
                                "opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100",
                            )}
                          >
                            <DotsThreeHorizontalStrokeIcon />
                          </IconButton>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">{menu(item)}</DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))
      )}
    </nav>
  );
}
