"use client";

import { ChevronRightStrokeIcon } from "@liteds/icons-react";
import { useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useControlled } from "./input-utils";

export type TreeViewItem = {
  id: string;
  label: string;
  /** A 16px icon before the label. A function gets whether the item is open, for a folder that opens. */
  icon?: ReactNode | ((open: boolean) => ReactNode);
  /** A short text at the end, such as a count. */
  detail?: ReactNode;
  children?: readonly TreeViewItem[];
  disabled?: boolean;
};

export type TreeViewProps = Omit<ComponentProps<"ul">, "children" | "onSelect" | "defaultValue"> & {
  /** Names the tree for screen readers. */
  "aria-label": string;
  items: readonly TreeViewItem[];
  /** The id of the chosen item. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** The ids of the open items. */
  expanded?: readonly string[];
  defaultExpanded?: readonly string[];
  onExpandedChange?: (ids: string[]) => void;
};

type Row = { item: TreeViewItem; parent?: string };

/**
 * Folders in folders: a list that opens and closes at every level. One stop for Tab; the arrow keys walk through the
 * rows and open or close them, and typing a letter jumps to the next name that starts with it.
 */
export function TreeView({
  items,
  value,
  defaultValue = "",
  onValueChange,
  expanded,
  defaultExpanded = [],
  onExpandedChange,
  className,
  ...props
}: TreeViewProps) {
  const [chosen, choose] = useControlled(value, defaultValue, onValueChange);
  const [open, setOpen] = useControlled<readonly string[]>(expanded, defaultExpanded, (ids) => onExpandedChange?.([...ids]));
  const [active, setActive] = useState<string>();
  const root = useRef<HTMLUListElement>(null);

  const rows: Row[] = [];
  const walk = (list: readonly TreeViewItem[], parent?: string) =>
    list.forEach((item) => {
      rows.push({ item, parent });
      if (item.children && open.includes(item.id)) walk(item.children, item.id);
    });
  walk(items);
  const shown = (id?: string) => rows.some((row) => row.item.id === id);
  const stop = shown(active) ? active : shown(chosen) ? chosen : rows[0]?.item.id;

  const toggle = (id: string) => setOpen(open.includes(id) ? open.filter((one) => one !== id) : [...open, id]);
  const pick = (item: TreeViewItem) => {
    if (item.disabled) return;
    choose(item.id);
    if (item.children) toggle(item.id);
  };
  const go = (id?: string) => {
    if (!id) return;
    setActive(id);
    root.current?.querySelector<HTMLElement>(`[data-tree-item="${CSS.escape(id)}"]`)?.focus();
  };

  const onKeyDown = (event: KeyboardEvent, item: TreeViewItem) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const at = rows.findIndex((row) => row.item.id === item.id);
    const isOpen = open.includes(item.id);
    const keys: Record<string, () => void> = {
      ArrowDown: () => go(rows[at + 1]?.item.id),
      ArrowUp: () => go(rows[at - 1]?.item.id),
      Home: () => go(rows[0]?.item.id),
      End: () => go(rows[rows.length - 1]?.item.id),
      ArrowRight: () => item.children && (isOpen ? go(item.children[0]?.id) : toggle(item.id)),
      ArrowLeft: () => (item.children && isOpen ? toggle(item.id) : go(rows[at].parent)),
      Enter: () => pick(item),
      " ": () => pick(item),
    };
    if (keys[event.key]) {
      event.preventDefault();
      keys[event.key]();
    } else if (event.key.length === 1) {
      const letter = event.key.toLowerCase();
      go([...rows.slice(at + 1), ...rows.slice(0, at)].find((row) => row.item.label.toLowerCase().startsWith(letter))?.item.id);
    }
  };

  const renderItems = (list: readonly TreeViewItem[], level: number) =>
    list.map((item, i) => {
      const isOpen = Boolean(item.children) && open.includes(item.id);
      return (
        <li key={item.id} role="none" className="relative">
          <div
            role="treeitem"
            data-tree-item={item.id}
            aria-level={level}
            aria-posinset={i + 1}
            aria-setsize={list.length}
            aria-expanded={item.children ? isOpen : undefined}
            aria-selected={chosen === item.id}
            aria-disabled={item.disabled || undefined}
            tabIndex={stop === item.id ? 0 : -1}
            onFocus={() => setActive(item.id)}
            onKeyDown={(event) => onKeyDown(event, item)}
            onClick={() => pick(item)}
            style={{ paddingInlineStart: `${(level - 1) * 1.25 + 0.375}rem` }}
            className={cn(
              "flex h-8 cursor-pointer items-center gap-1.5 rounded-sm pr-2 text-small text-fg transition-colors select-none hover:bg-muted focus-visible:-outline-offset-2 pointer-coarse:h-11",
              "aria-disabled:cursor-default aria-disabled:opacity-50 aria-disabled:hover:bg-transparent",
              chosen === item.id && "bg-primary-subtle font-medium text-link hover:bg-primary-subtle",
            )}
          >
            <ChevronRightStrokeIcon
              aria-hidden="true"
              className={cn(
                "size-3.5 shrink-0 text-fg-muted transition-transform duration-(--duration-normal)",
                isOpen && "rotate-90",
                !item.children && "invisible",
              )}
            />
            {item.icon && (
              <span aria-hidden="true" className={cn("flex shrink-0 [&_svg]:size-4", chosen !== item.id && "text-fg-muted")}>
                {typeof item.icon === "function" ? item.icon(isOpen) : item.icon}
              </span>
            )}
            <span className="min-w-0 flex-1 truncate">{item.label}</span>
            {item.detail && <span className="shrink-0 text-caption font-regular text-fg-muted">{item.detail}</span>}
          </div>
          {isOpen && item.children && (
            <ul role="group" className="relative animate-fade-in">
              {/* The line down from the parent, so the eye finds its level. */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 z-10 w-px bg-line"
                style={{ insetInlineStart: `${(level - 1) * 1.25 + 0.8125}rem` }}
              />
              {renderItems(item.children, level + 1)}
            </ul>
          )}
        </li>
      );
    });

  return (
    <ul ref={root} data-slot="tree-view" role="tree" className={cn("w-full text-left", className)} {...props}>
      {renderItems(items, 1)}
    </ul>
  );
}
