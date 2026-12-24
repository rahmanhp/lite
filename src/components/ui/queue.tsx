"use client";

import { ArrowUpStrokeIcon, CancelStrokeIcon, PencilStrokeIcon } from "@liteds/icons-react";
import { AnimatePresence, MotionConfig, Reorder, useDragControls } from "motion/react";
import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { IconButton } from "./icon-button";

const LABELS = {
  title: "Up next",
  count: (count: number) => (count === 1 ? "1 message waiting" : `${count} messages waiting`),
  move: (text: string) => `Move ${text}`,
  /** How to use the handle with a keyboard. */
  moveHint: "Use the up and down arrow keys to change the place.",
  moved: (place: number, count: number) => `Moved to ${place} of ${count}`,
  send: (text: string) => `Send ${text} now`,
  edit: (text: string) => `Edit ${text}`,
  remove: (text: string) => `Remove ${text}`,
};

export type QueueItem = {
  id: string;
  text: string;
  /** One line under the text, such as the files that go with it. */
  details?: ReactNode;
};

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

const SPRING = { type: "spring", stiffness: 500, damping: 40 } as const;

type RowProps = {
  item: QueueItem;
  labels: typeof LABELS;
  hint: string;
  onMove: (by: -1 | 1) => void;
  onRemove: () => void;
  onSendNow?: () => void;
  onEdit?: () => void;
};

function Row({ item, labels: l, hint, onMove, onRemove, onSendNow, onEdit }: RowProps) {
  const controls = useDragControls();
  const [dragging, setDragging] = useState(false);
  return (
    <Reorder.Item
      value={item}
      dragListener={false}
      dragControls={controls}
      onDragStart={() => setDragging(true)}
      onDragEnd={() => setDragging(false)}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 16 }}
      transition={SPRING}
      data-queue-item={item.id}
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
        onPointerDown={(event) => controls.start(event)}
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
    </Reorder.Item>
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
  // A moved row keeps the focus on its handle; after Remove it goes to the row that took the place.
  useEffect(() => {
    if (!focus.current) return;
    const { id, action } = focus.current;
    focus.current = null;
    root.current?.querySelector<HTMLElement>(`[data-queue-item="${CSS.escape(id)}"] [data-action=${action}]`)?.focus();
  }, [items]);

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
      <MotionConfig reducedMotion="user">
        <Reorder.Group axis="y" role="list" values={items} onReorder={onItemsChange} className="flex flex-col">
          <AnimatePresence initial={false} mode="popLayout">
            {items.map((item, i) => (
              <Row
                key={item.id}
                item={item}
                labels={l}
                hint={hint}
                onMove={(by) => move(i, by)}
                onRemove={() => remove(i)}
                onSendNow={onSendNow && (() => onSendNow(item))}
                onEdit={onEdit && (() => onEdit(item))}
              />
            ))}
          </AnimatePresence>
        </Reorder.Group>
      </MotionConfig>
      <span id={hint} hidden>
        {l.moveHint}
      </span>
      <span role="status" className="sr-only">
        {news}
      </span>
    </section>
  );
}
