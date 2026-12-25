"use client";

import { ChevronRightStrokeIcon, CheckStrokeIcon, MinusStrokeIcon } from "@liteds/icons-react";
import { useId, useRef, useState, type ComponentProps, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { checkboxVariants } from "./checkbox";
import { useControlled } from "./input-utils";

export type TreeItem = {
  id: string;
  label: string;
  /** Text at the end of the row, such as a number of files. */
  detail?: string;
  disabled?: boolean;
  children?: TreeItem[];
};

export type CheckboxTreeProps = Omit<ComponentProps<"ul">, "defaultValue" | "onChange" | "children"> & {
  items: TreeItem[];
  /** Ids of the checked items at the ends of the branches. A branch follows from what is in it. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (ids: string[]) => void;
  /** Ids of the branches that start open. */
  defaultExpanded?: string[];
  name?: string;
  "aria-label"?: string;
};

type Row = { item: TreeItem; level: number; parent: string | null; index: number; count: number };

const leaves = (item: TreeItem): TreeItem[] => (item.children?.length ? item.children.flatMap(leaves) : [item]);
const free = (item: TreeItem): string[] =>
  item.disabled ? [] : item.children?.length ? item.children.flatMap(free) : [item.id];

/**
 * Checkboxes in branches. Checking a branch checks everything in it, and a branch with only some of its items on shows
 * a dash. One Tab stop: the arrow keys move, open and close, and Space checks.
 */
export function CheckboxTree({
  items,
  value: valueProp,
  defaultValue = [],
  onValueChange,
  defaultExpanded = [],
  name,
  className,
  ...props
}: CheckboxTreeProps) {
  const id = useId();
  const list = useRef<HTMLUListElement>(null);
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [focused, setFocused] = useState<string | undefined>(items[0]?.id);

  const flatten = (branch: TreeItem[], level: number, parent: string | null): Row[] =>
    branch.flatMap((item, index) => [
      { item, level, parent, index, count: branch.length },
      ...(item.children?.length && expanded.includes(item.id) ? flatten(item.children, level + 1, item.id) : []),
    ]);
  const rows = flatten(items, 1, null);
  // The row with the Tab stop can be inside a branch that was closed.
  const stop = rows.some((row) => row.item.id === focused) ? focused : rows[0]?.item.id;

  const stateOf = (item: TreeItem) => {
    const ids = leaves(item).map((leaf) => leaf.id);
    const on = ids.filter((leaf) => value.includes(leaf)).length;
    return on === 0 ? "unchecked" : on === ids.length ? "checked" : "indeterminate";
  };
  const toggle = (item: TreeItem) => {
    const ids = free(item);
    if (ids.length === 0) return;
    const on = ids.every((leaf) => value.includes(leaf));
    setValue(on ? value.filter((leaf) => !ids.includes(leaf)) : [...value, ...ids.filter((leaf) => !value.includes(leaf))]);
  };
  const setOpen = (item: TreeItem, open: boolean) =>
    setExpanded((now) => (open ? [...now.filter((other) => other !== item.id), item.id] : now.filter((other) => other !== item.id)));
  const focus = (itemId: string | null | undefined) => {
    if (!itemId) return;
    setFocused(itemId);
    list.current?.querySelector<HTMLElement>(`[id="${CSS.escape(`${id}-${itemId}`)}"]`)?.focus();
  };
  const onKeyDown = (event: KeyboardEvent, at: number) => {
    const { item, parent } = rows[at];
    const open = Boolean(item.children?.length) && expanded.includes(item.id);
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "ArrowDown") focus(rows[at + 1]?.item.id);
    else if (event.key === "ArrowUp") focus(rows[at - 1]?.item.id);
    else if (event.key === "Home") focus(rows[0].item.id);
    else if (event.key === "End") focus(rows[rows.length - 1].item.id);
    else if (event.key === "ArrowRight") {
      if (open) focus(rows[at + 1]?.item.id);
      else if (item.children?.length) setOpen(item, true);
    } else if (event.key === "ArrowLeft") {
      if (open) setOpen(item, false);
      else focus(parent);
    } else if (event.key === " " || event.key === "Enter") toggle(item);
    else if (/^\p{L}|\p{N}$/u.test(event.key) && event.key.length === 1) {
      // A letter goes to the next row that starts with it.
      const after = [...rows.slice(at + 1), ...rows.slice(0, at + 1)];
      focus(after.find((row) => row.item.label.toLowerCase().startsWith(event.key.toLowerCase()))?.item.id);
    } else return;
    event.preventDefault();
  };

  return (
    <>
      <ul ref={list} role="tree" data-slot="checkbox-tree" className={cn("flex w-full flex-col gap-0.5 text-small text-fg", className)} {...props}>
        {rows.map(({ item, level, index, count }, at) => {
          const branch = Boolean(item.children?.length);
          const open = branch && expanded.includes(item.id);
          const state = stateOf(item);
          return (
            <li
              key={item.id}
              id={`${id}-${item.id}`}
              // A tree of checkboxes says what is on with aria-checked; aria-selected next to it would say it twice.
              // eslint-disable-next-line jsx-a11y/role-has-required-aria-props
              role="treeitem"
              tabIndex={item.id === stop ? 0 : -1}
              aria-level={level}
              aria-posinset={index + 1}
              aria-setsize={count}
              aria-expanded={branch ? open : undefined}
              aria-checked={state === "indeterminate" ? "mixed" : state === "checked"}
              aria-disabled={item.disabled || undefined}
              onFocus={() => setFocused(item.id)}
              onKeyDown={(event) => onKeyDown(event, at)}
              onClick={() => toggle(item)}
              style={{ paddingLeft: `${(level - 1) * 1.5}rem` }}
              className={cn(
                "flex min-h-8 items-center gap-2 rounded-md pr-2 transition-colors select-none hover:bg-muted focus-visible:-outline-offset-2",
                item.disabled ? "cursor-not-allowed text-fg-subtle" : "cursor-pointer",
                level > 1 && "animate-fade-in",
              )}
            >
              {branch ? (
                <span
                  aria-hidden="true"
                  onClick={(event) => {
                    event.stopPropagation();
                    setOpen(item, !open);
                  }}
                  className="-mr-1 flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-fg-muted hover:text-fg"
                >
                  <ChevronRightStrokeIcon className={cn("size-4 transition-transform duration-(--duration-slow)", open && "rotate-90")} />
                </span>
              ) : (
                <span className="-mr-1 w-6 shrink-0" />
              )}
              <span aria-hidden="true" data-state={state} className={cn(checkboxVariants({ size: "md" }), "cursor-[inherit]", item.disabled && "opacity-50")}>
                {state === "checked" && <CheckStrokeIcon className="animate-spring-in" />}
                {state === "indeterminate" && <MinusStrokeIcon />}
              </span>
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              {item.detail && <span className="shrink-0 text-caption text-fg-muted">{item.detail}</span>}
            </li>
          );
        })}
      </ul>
      {name && value.map((leaf) => <input key={leaf} type="hidden" name={name} value={leaf} />)}
    </>
  );
}
