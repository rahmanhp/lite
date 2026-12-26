/** @jsxImportSource preact */
import { checkStrokeIcon, chevronLeftStrokeIcon, chevronRightStrokeIcon, chevronsLeftStrokeIcon, chevronsRightStrokeIcon } from "@liteds/icons";
import { type KeyboardEvent, useRef, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import { useId } from "@/lib/id";
import type { ComponentProps } from "@/lib/props";
import { checkboxVariants } from "../checkbox/checkbox";
import { IconButton } from "../icon-button/preact";
import { fill } from "../input-utils/input-utils";
import { useControlled } from "../input-utils/preact";
import { SearchInput } from "../search-input/preact";
import { LABELS, type PaneProps, type TransferItem } from "./transfer-list";

const CheckStrokeIcon = createIcon(checkStrokeIcon);
const ChevronsRightStrokeIcon = createIcon(chevronsRightStrokeIcon);
const ChevronRightStrokeIcon = createIcon(chevronRightStrokeIcon);
const ChevronLeftStrokeIcon = createIcon(chevronLeftStrokeIcon);
const ChevronsLeftStrokeIcon = createIcon(chevronsLeftStrokeIcon);

export type TransferListProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange" | "children"> & {
  items: TransferItem[];
  /** Ids in the second list, in their order. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (ids: string[]) => void;
  /** Shows a search field above each list. */
  searchable?: boolean;
  labels?: Partial<typeof LABELS>;
};
function Pane({ title, items, picked, onPick, onMove, searchable, labels: l }: PaneProps) {
  const id = useId();
  const list = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState("");
  const [wanted, setActive] = useState(0);
  const rows = items.filter((item) => `${item.label} ${item.detail ?? ""}`.toLowerCase().includes(query.trim().toLowerCase()));
  const active = Math.min(wanted, rows.length - 1);
  const free = rows.filter((item) => !item.disabled).map((item) => item.id);
  const on = free.filter((item) => picked.includes(item)).length;

  const toggle = (item: TransferItem) => {
    if (!item.disabled) onPick(picked.includes(item.id) ? picked.filter((other) => other !== item.id) : [...picked, item.id]);
  };
  const go = (to: number) => {
    setActive(to);
    const box = list.current;
    const row = box?.children[to] as HTMLElement | undefined;
    if (!box || !row) return;
    if (row.offsetTop < box.scrollTop) box.scrollTop = row.offsetTop - 4;
    else if (row.offsetTop + row.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = row.offsetTop + row.offsetHeight - box.clientHeight + 4;
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (rows.length === 0) return;
    if (event.key === "ArrowDown") go(Math.min(rows.length - 1, active + 1));
    else if (event.key === "ArrowUp") go(Math.max(0, active - 1));
    else if (event.key === "Home") go(0);
    else if (event.key === "End") go(rows.length - 1);
    else if (event.key === " ") toggle(rows[active]);
    else if (event.key === "Enter") onMove(picked.length > 0 ? picked : rows[active].disabled ? [] : [rows[active].id]);
    else if (event.key.toLowerCase() === "a" && (event.metaKey || event.ctrlKey)) onPick(on === free.length ? [] : free);
    else return;
    event.preventDefault();
  };

  return (
    <section aria-labelledby={`${id}-title`} className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-line bg-bg">
      <header className="flex h-10 items-center justify-between gap-2 border-b border-line px-3">
        <h3 id={`${id}-title`} className="truncate text-small font-medium text-fg">
          {title}
        </h3>
        <span className="shrink-0 text-caption text-fg-muted tabular-nums">{fill(l.count, { selected: picked.length, total: items.length })}</span>
      </header>
      {searchable && (
        <div className="border-b border-line p-2">
          <SearchInput
            size="sm"
            aria-label={fill(l.search, { list: title })}
            placeholder={fill(l.search, { list: title })}
            value={query}
            onValueChange={(next) => {
              setQuery(next);
              setActive(0);
            }}
          />
        </div>
      )}
      <div className="relative h-56">
        <ul
          ref={list}
          role="listbox"
          tabIndex={0}
          aria-multiselectable="true"
          aria-labelledby={`${id}-title`}
          aria-activedescendant={active >= 0 ? `${id}-${rows[active].id}` : undefined}
          onKeyDown={onKeyDown}
          className="group/list relative h-full overflow-y-auto overscroll-contain p-1 focus-visible:-outline-offset-2"
        >
          {rows.map((item, i) => {
            const selected = picked.includes(item.id);
            return (
              <li
                key={item.id}
                id={`${id}-${item.id}`}
                role="option"
                aria-selected={selected}
                aria-disabled={item.disabled || undefined}
                onClick={() => {
                  setActive(i);
                  toggle(item);
                }}
                onDblClick={() => !item.disabled && onMove([item.id])}
                className={cn(
                  "flex min-h-9 animate-fade-in items-center gap-2.5 rounded-sm px-2 py-1 text-small text-fg transition-colors select-none",
                  item.disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:bg-muted",
                  i === active && "group-focus-visible/list:bg-muted",
                )}
              >
                <span aria-hidden="true" data-state={selected ? "checked" : "unchecked"} className={cn(checkboxVariants({ size: "md" }), "cursor-[inherit]")}>
                  {selected && <CheckStrokeIcon className="animate-spring-in" />}
                </span>
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                {item.detail && <span className="shrink-0 text-caption text-fg-muted">{item.detail}</span>}
              </li>
            );
          })}
        </ul>
        {rows.length === 0 && (
          <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-small text-fg-muted">
            {items.length === 0 ? l.empty : l.noMatch}
          </p>
        )}
      </div>
    </section>
  );
}
/**
 * Two lists side by side, or one above the other where it is narrow. Check items and move them with the buttons
 * between the lists, press Enter, or double-click one.
 */
export function TransferList({
  items,
  value: valueProp,
  defaultValue = [],
  onValueChange,
  searchable = true,
  labels,
  className,
  ...props
}: TransferListProps) {
  const l = { ...LABELS, ...labels };
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const [picked, setPicked] = useState<string[]>([]);
  const [said, setSaid] = useState("");
  const chosen = value.flatMap((itemId) => items.find((item) => item.id === itemId) ?? []);
  const available = items.filter((item) => !value.includes(item.id));
  const pickedIn = (list: TransferItem[]) => list.filter((item) => picked.includes(item.id)).map((item) => item.id);
  const freeIn = (list: TransferItem[]) => list.filter((item) => !item.disabled).map((item) => item.id);

  const move = (ids: string[], to: "available" | "chosen") => {
    if (ids.length === 0) return;
    setValue(to === "chosen" ? [...value, ...ids] : value.filter((itemId) => !ids.includes(itemId)));
    setPicked(picked.filter((itemId) => !ids.includes(itemId)));
    setSaid(fill(l.moved, { count: ids.length, list: l[to] }));
  };
  const pane = (list: TransferItem[], here: "available" | "chosen") => (
    <Pane
      title={l[here]}
      items={list}
      picked={pickedIn(list)}
      onPick={(ids) => setPicked([...picked.filter((itemId) => !list.some((item) => item.id === itemId)), ...ids])}
      onMove={(ids) => move(ids, here === "available" ? "chosen" : "available")}
      searchable={searchable}
      labels={l}
    />
  );
  const actions = [
    { label: fill(l.addAll, { list: l.chosen }), ids: freeIn(available), to: "chosen", Icon: ChevronsRightStrokeIcon },
    { label: fill(l.add, { list: l.chosen }), ids: pickedIn(available), to: "chosen", Icon: ChevronRightStrokeIcon },
    { label: fill(l.add, { list: l.available }), ids: pickedIn(chosen), to: "available", Icon: ChevronLeftStrokeIcon },
    { label: fill(l.addAll, { list: l.available }), ids: freeIn(chosen), to: "available", Icon: ChevronsLeftStrokeIcon },
  ] as const;

  return (
    <div data-slot="transfer-list" className={cn("@container w-full", className)} {...props}>
      <div className="flex flex-col gap-3 @[30rem]:flex-row @[30rem]:items-center">
        <div className="flex min-w-0 flex-1 *:flex-1">{pane(available, "available")}</div>
        <div className="flex justify-center gap-1 @[30rem]:flex-col">
          {actions.map(({ label, ids, to, Icon }) => (
            <IconButton key={label} size="sm" variant="secondary" aria-label={label} aria-disabled={ids.length === 0 || undefined} onClick={() => move([...ids], to)}>
              <Icon className="rotate-90 @[30rem]:rotate-0" />
            </IconButton>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 *:flex-1">{pane(chosen, "chosen")}</div>
      </div>
      <span role="status" className="sr-only">
        {said}
      </span>
    </div>
  );
}
