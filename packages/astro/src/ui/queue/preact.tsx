/** @jsxImportSource preact */
import { arrowUpStrokeIcon, cancelStrokeIcon, pencilStrokeIcon } from "@liteds/icons";
import { useEffect, useLayoutEffect, useRef, useState } from "preact/compat";
import { createDrag } from "@/lib/browser/drag";
import { flip } from "@/lib/browser/motion";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import { useId } from "@/lib/id";
import type { ComponentProps } from "@/lib/props";
import { IconButton } from "../icon-button/preact";
import { LABELS, type QueueItem, type RowProps } from "./queue";

const ArrowUpStrokeIcon = createIcon(arrowUpStrokeIcon);
const CancelStrokeIcon = createIcon(cancelStrokeIcon);
const PencilStrokeIcon = createIcon(pencilStrokeIcon);

export type QueueProps = Omit<ComponentProps<"section">, "children" | "title"> & {
  title?: string;
  /** In the order they are sent. Renders nothing when it is empty. */
  items: QueueItem[];
  /** Called with the new order after a drag or an arrow key, and without the item after Remove. */
  onItemsChange: (items: QueueItem[]) => void;
  /** Shows Send now when set. It stops the current reply and sends this one. */
  onSendNow?: (item: QueueItem) => void;
  /** Shows Edit when set. Put the text back in Prompt Input. */
  onEdit?: (item: QueueItem) => void;
  labels?: Partial<typeof LABELS>;
};

function Row({ held: dragging, onHold, item, labels: l, hint, onMove, onRemove, onSendNow, onEdit }: RowProps & { held: boolean; onHold: (event: PointerEvent) => void }) {
  return (
    <li
      data-queue-item={item.id}
      data-drag-item={item.id}
      className={cn(
        "relative flex items-center gap-2 rounded-md bg-bg py-1 pr-1 pl-1 transition-shadow",
        dragging ? "z-10 shadow-lg ring-1 ring-line" : "hover:bg-surface",
      )}
    >
      <button
        type="button"
        data-action="move"
        aria-label={l.move(item.text)}
        aria-describedby={hint}
        onPointerDown={onHold}
        onKeyDown={(event) => {
          if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
          event.preventDefault();
          onMove(event.key === "ArrowUp" ? -1 : 1);
        }}
        className={cn(
          "flex size-8 shrink-0 touch-none items-center justify-center rounded-md text-fg-muted transition-colors hover:text-fg",
          dragging ? "cursor-grabbing" : "cursor-grab",
        )}
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" className="size-4">
          {[4, 8, 12].map((y) => [6, 10].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1" />))}
        </svg>
      </button>
      <span className="flex min-w-0 flex-1 flex-col">
        <span title={item.text} className="line-clamp-2 text-small text-fg">
          {item.text}
        </span>
        {item.details && <span className="truncate text-caption text-fg-muted">{item.details}</span>}
      </span>
      <span className="flex shrink-0 items-center text-fg-muted">
        {onSendNow && (
          <IconButton size="sm" aria-label={l.send(item.text)} onClick={onSendNow}>
            <ArrowUpStrokeIcon />
          </IconButton>
        )}
        {onEdit && (
          <IconButton size="sm" aria-label={l.edit(item.text)} onClick={onEdit}>
            <PencilStrokeIcon />
          </IconButton>
        )}
        <IconButton size="sm" data-action="remove" aria-label={l.remove(item.text)} onClick={onRemove}>
          <CancelStrokeIcon />
        </IconButton>
      </span>
    </li>
  );
}

/**
 * Messages people wrote while the assistant was busy, in the order they will be sent. Drag the handle, or use the arrow
 * keys on it, to change the order. Sits above Prompt Input and goes away when it is empty.
 */
export function Queue({ title, items, onItemsChange, onSendNow, onEdit, labels, className, ...props }: QueueProps) {
  const l = { ...LABELS, ...labels };
  const root = useRef<HTMLElement>(null);
  const hint = useId();
  const focus = useRef<{ id: string; action: string } | null>(null);
  const [news, setNews] = useState("");
  const list = useRef<HTMLUListElement>(null);
  const [held, setHeld] = useState<string | null>(null);
  // While a row is held, the list shows where it would land; the page hears about it at the drop.
  const [draft, setDraft] = useState<QueueItem[] | null>(null);
  const latest = useRef({ items, shown: items, onItemsChange });
  latest.current = { items, shown: draft ?? items, onItemsChange };
  const holding = useRef<string | null>(null);
  holding.current = held;
  const [drag] = useState(() => {
    const end = () => {
      setHeld(null);
      setDraft(null);
    };
    return createDrag({
      root: () => root.current,
      onStart: setHeld,
      onPlace: (id, _, index) => {
        const { shown } = latest.current;
        const next = shown.filter((item) => item.id !== id);
        next.splice(index, 0, shown.find((item) => item.id === id)!);
        if (next.some((item, i) => item !== shown[i])) setDraft((latest.current.shown = next));
      },
      onDrop: () => {
        const { items: old, shown, onItemsChange: change } = latest.current;
        if (shown.some((item, i) => item !== old[i])) change(shown);
        end();
      },
      onCancel: end,
    });
  });
  const [slide] = useState(() =>
    flip(() => list.current, "[data-queue-item]", {
      key: (row) => row.dataset.queueItem ?? "",
      skip: (row) => row.dataset.queueItem === holding.current,
      enter: [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }],
      exit: [{ opacity: 1 }, { opacity: 0, transform: "translateX(16px)" }],
    }),
  );
  if (typeof window !== "undefined") slide.read();
  useLayoutEffect(() => slide.play());
  useEffect(() => drag.cancel, [drag]);
  // A moved row keeps the focus on its handle; after Remove it goes to the row that took the place.
  useEffect(() => {
    if (!focus.current) return;
    const { id, action } = focus.current;
    focus.current = null;
    root.current?.querySelector<HTMLElement>(`[data-queue-item="${CSS.escape(id)}"] [data-action=${action}]`)?.focus();
  }, [items]);

  const shown = draft ?? items;
  if (items.length === 0) return null;
  const move = (index: number, by: -1 | 1) => {
    const to = index + by;
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    [next[index], next[to]] = [next[to], next[index]];
    focus.current = { id: items[index].id, action: "move" };
    setNews(l.moved(to + 1, items.length));
    onItemsChange(next);
  };
  const remove = (index: number) => {
    const next = items.filter((_, i) => i !== index);
    const neighbor = next[Math.min(index, next.length - 1)];
    if (neighbor) focus.current = { id: neighbor.id, action: "remove" };
    onItemsChange(next);
  };

  return (
    <section
      ref={root}
      data-slot="queue"
      aria-label={title ?? l.title}
      className={cn("w-full rounded-lg border border-line bg-bg p-1.5 text-left", className)}
      {...props}
    >
      <header className="flex items-center justify-between gap-3 px-2 pt-1 pb-1.5 text-caption">
        <span className="font-medium text-fg">{title ?? l.title}</span>
        <span role="status" className="text-fg-muted">
          {l.count(items.length)}
        </span>
      </header>
      <ul ref={list} role="list" data-drag-list="queue" className="relative flex flex-col">
        {shown.map((item, i) => (
          <Row
            key={item.id}
            item={item}
            labels={l}
            hint={hint}
            held={held === item.id}
            onHold={(event) => drag.press(event, item.id)}
            onMove={(by) => move(i, by)}
            onRemove={() => remove(i)}
            onSendNow={onSendNow && (() => onSendNow(item))}
            onEdit={onEdit && (() => onEdit(item))}
          />
        ))}
      </ul>
      <span id={hint} hidden>
        {l.moveHint}
      </span>
      <span role="status" className="sr-only">
        {news}
      </span>
    </section>
  );
}
