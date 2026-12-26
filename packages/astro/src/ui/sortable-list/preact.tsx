/** @jsxImportSource preact */
import { arrowDownStrokeIcon, arrowUpStrokeIcon } from "@liteds/icons";
import { useRef, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";
import { useDrag } from "@/lib/primitives/drag";
import type { ComponentProps } from "@/lib/props";
import { DragHandle } from "../data-utils/preact";
import { IconButton } from "../icon-button/preact";
import { fill } from "../input-utils/input-utils";
import { useControlled } from "../input-utils/preact";
import { LABELS, type SortableItem } from "./sortable-list";

const ArrowDownStrokeIcon = createIcon(arrowDownStrokeIcon);
const ArrowUpStrokeIcon = createIcon(arrowUpStrokeIcon);

export type SortableListProps<Item extends SortableItem> = Omit<ComponentProps<"ol">, "onChange" | "defaultValue" | "children" | "ref"> & {
  items?: Item[];
  defaultItems?: Item[];
  onItemsChange?: (items: Item[]) => void;
  /** The content of a row, in place of the icon, label and detail. */
  renderItem?: (item: Item, index: number) => Content;
  /** Up and down buttons, for people who can't drag. Turn them off only when there is another way to set the order. */
  moveButtons?: boolean;
  labels?: Partial<typeof LABELS>;
};

function moved<Item extends SortableItem>(items: Item[], id: string, to: number) {
  const next = items.filter((item) => item.id !== id);
  const item = items.find((one) => one.id === id);
  if (item) next.splice(to, 0, item);
  return next;
}

/** A list people put in their own order: drag a row by its handle, use the keyboard, or press the arrows. */
export function SortableList<Item extends SortableItem>({
  items: itemsProp,
  defaultItems = [],
  onItemsChange,
  renderItem,
  moveButtons = true,
  labels,
  className,
  ...props
}: SortableListProps<Item>) {
  const l = { ...LABELS, ...labels };
  const root = useRef<HTMLOListElement>(null);
  const [items, setItems] = useControlled(itemsProp, defaultItems, onItemsChange);
  // While a row is held, the list shows where it would land; the page hears about it at the drop.
  const [draft, setDraft] = useState<Item[] | null>(null);
  const shown = draft ?? items;
  const latest = useRef(shown);
  latest.current = shown;
  const [said, setSaid] = useState("");
  const say = (text: string, id: string, list = latest.current) =>
    fill(text, { name: list.find((item) => item.id === id)?.label ?? "", position: list.findIndex((item) => item.id === id) + 1, total: list.length });

  const drag = useDrag({
    root,
    words: l,
    say: (text, id) => say(text, id),
    onPlace: (id, _, index) => {
      const next = moved(latest.current, id, index);
      if (next.some((item, i) => item !== latest.current[i])) setDraft((latest.current = next));
    },
    onDrop: () => {
      if (latest.current.some((item, i) => item !== items[i])) setItems(latest.current);
      setDraft(null);
    },
    onCancel: () => setDraft(null),
  });
  const move = (item: Item, to: number) => {
    if (item.disabled || to < 0 || to >= items.length) return;
    const next = moved(items, item.id, to);
    setItems(next);
    setSaid(say(l.moved, item.id, next));
  };

  return (
    <>
      <ol ref={root} data-slot="sortable-list" data-drag-list="list" role="list" className={cn("flex w-full flex-col gap-2 text-left", className)} {...props}>
        {shown.map((item, index) => {
          const { onKeyDown, onPointerDown, ...handle } = drag.handle(item.id, item.disabled);
          return (
            <li
              key={item.id}
              data-drag-item={item.id}
              className={cn(
                "flex min-h-12 items-center gap-2 rounded-md border border-line bg-bg py-1.5 pr-1.5 pl-2",
                drag.held === item.id && "relative z-10 border-line-strong shadow-lg",
                item.disabled && "bg-surface",
              )}
            >
              <DragHandle
                {...handle}
                onPointerDown={onPointerDown}
                onKeyDown={onKeyDown}
                aria-label={fill(l.drag, { name: item.label })}
                aria-disabled={item.disabled || undefined}
                className={cn(item.disabled && "pointer-events-none opacity-50")}
              />
              {renderItem ? (
                <div className="min-w-0 flex-1">{renderItem(item, index)}</div>
              ) : (
                <>
                  {item.icon && <span className="flex shrink-0 text-fg-muted [&_svg]:size-4.5">{item.icon}</span>}
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-small font-medium text-fg">{item.label}</span>
                    {item.detail && <span className="truncate text-caption text-fg-muted">{item.detail}</span>}
                  </span>
                </>
              )}
              {moveButtons && (
                <span className="flex shrink-0">
                  <IconButton
                    size="sm"
                    aria-label={fill(l.up, { name: item.label })}
                    aria-disabled={index === 0 || item.disabled}
                    onClick={() => move(item, index - 1)}
                    className="text-fg-muted"
                  >
                    <ArrowUpStrokeIcon aria-hidden="true" />
                  </IconButton>
                  <IconButton
                    size="sm"
                    aria-label={fill(l.down, { name: item.label })}
                    aria-disabled={index === shown.length - 1 || item.disabled}
                    onClick={() => move(item, index + 1)}
                    className="text-fg-muted"
                  >
                    <ArrowDownStrokeIcon aria-hidden="true" />
                  </IconButton>
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {drag.status}
      <span role="status" className="sr-only">
        {said}
      </span>
    </>
  );
}
