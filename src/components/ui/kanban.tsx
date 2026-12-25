"use client";

import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { DotsThreeHorizontalStrokeIcon, PlusStrokeIcon } from "@liteds/icons-react";
import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { DRAG_LABELS, toneSolid, type DataTone } from "./data-utils";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "./dropdown-menu";
import { IconButton } from "./icon-button";
import { fill, useControlled } from "./input-utils";

const LABELS = {
  ...DRAG_LABELS,
  board: "Board",
  moved: "{name} is in {column}, at position {position} of {total}.",
  dropped: "{name} dropped in {column}, at position {position} of {total}.",
  picked: "{name} picked up in {column}, at position {position} of {total}.",
  menu: "Move {name} to another column",
  moveTo: "Move to",
  add: "Add a card to {column}",
  empty: "No cards",
  over: "Over the limit",
  count: "{count} cards",
};

export type KanbanColumn = {
  id: string;
  title: string;
  tone?: DataTone;
  /** The most cards that should be here. The count turns red above it; cards can still go in. */
  limit?: number;
};

export type KanbanCard = {
  id: string;
  /** The id of its column. */
  column: string;
  title: string;
  /** Under the title: labels, a date, people. */
  meta?: ReactNode;
};

export type KanbanProps<Card extends KanbanCard> = Omit<ComponentProps<"div">, "children" | "onChange"> & {
  columns: KanbanColumn[];
  /** All cards, in the order they have in their columns. */
  cards?: Card[];
  defaultCards?: Card[];
  onCardsChange?: (cards: Card[]) => void;
  /** The content of a card, in place of the title and `meta`. */
  renderCard?: (card: Card) => ReactNode;
  onCardSelect?: (card: Card) => void;
  /** Adds a + button to each column. */
  onAdd?: (column: string) => void;
  labels?: Partial<typeof LABELS>;
};

/** Puts a card in a column, before another card or at the end. */
function put<Card extends KanbanCard>(cards: Card[], id: UniqueIdentifier, column: string, before?: UniqueIdentifier) {
  const card = cards.find((item) => item.id === id);
  if (!card) return cards;
  const rest = cards.filter((item) => item.id !== id);
  const at = before === undefined ? -1 : rest.findIndex((item) => item.id === before);
  const next = { ...card, column };
  return at < 0 ? [...rest, next] : [...rest.slice(0, at), next, ...rest.slice(at)];
}

/** Work in columns from start to done. Cards move by mouse, by touch (hold first), with the keys, or from their menu. */
export function Kanban<Card extends KanbanCard>({
  columns,
  cards: cardsProp,
  defaultCards = [],
  onCardsChange,
  renderCard,
  onCardSelect,
  onAdd,
  labels,
  className,
  ...props
}: KanbanProps<Card>) {
  const l = { ...LABELS, ...labels };
  const id = useId();
  const [cards, setCards] = useControlled(cardsProp, defaultCards, onCardsChange);
  // While a card is held, the board shows where it would land; the parent hears about it at the drop.
  const [draft, setDraft] = useState<Card[] | null>(null);
  const [held, setHeld] = useState<UniqueIdentifier | null>(null);
  const [said, setSaid] = useState("");
  const shown = draft ?? cards;
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates, keyboardCodes: { start: ["Space"], cancel: ["Escape"], end: ["Space", "Enter"] } }),
  );
  const inColumn = (list: Card[], column: string) => list.filter((card) => card.column === column);
  const columnOf = (list: Card[], key: UniqueIdentifier) => columns.find((column) => column.id === key)?.id ?? list.find((card) => card.id === key)?.column;

  /** The board after the held card is dropped on `over`. */
  const land = (list: Card[], active: UniqueIdentifier, over: UniqueIdentifier) => {
    const target = columnOf(list, over);
    if (target === undefined || active === over) return list;
    if (over === target) return columnOf(list, active) === target ? list : put(list, active, target);
    const own = inColumn(list, target).map((card) => card.id as UniqueIdentifier);
    const [from, to] = [own.indexOf(active), own.indexOf(over)];
    // Going down in the same column it takes the place after the card under it.
    return put(list, active, target, from >= 0 && from < to ? (own[to + 1] ?? undefined) : over);
  };
  const say = (text: string, list: Card[], key: UniqueIdentifier) => {
    const card = list.find((item) => item.id === key);
    if (!card) return "";
    const own = inColumn(list, card.column);
    return fill(text, {
      name: card.title,
      column: columns.find((column) => column.id === card.column)?.title ?? "",
      position: own.indexOf(card) + 1,
      total: own.length,
    });
  };

  const onDragOver = ({ active, over }: DragOverEvent) => {
    if (!over) return;
    // In its own column the cards already make room; only a new column changes the board during the drag.
    if (columnOf(shown, active.id) !== columnOf(shown, over.id)) setDraft(land(shown, active.id, over.id));
  };
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (over) {
      const next = land(shown, active.id, over.id);
      if (next.some((card, i) => card.id !== cards[i]?.id || card.column !== cards[i]?.column)) setCards(next);
    }
    setDraft(null);
    setHeld(null);
  };
  const moveTo = (card: Card, column: KanbanColumn) => {
    const next = put(cards, card.id, column.id);
    setCards(next);
    setSaid(say(l.dropped, next, card.id));
  };

  const body = (card: Card) =>
    renderCard ? (
      renderCard(card)
    ) : (
      <>
        <span className="pr-7 text-small font-medium text-fg">{card.title}</span>
        {card.meta && <span className="flex flex-wrap items-center gap-2 text-caption text-fg-muted">{card.meta}</span>}
      </>
    );
  const heldCard = shown.find((card) => card.id === held);

  return (
    <DndContext
      id={id}
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={({ active }) => {
        setHeld(active.id);
        setDraft(cards);
      }}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      onDragCancel={() => {
        setDraft(null);
        setHeld(null);
      }}
      accessibility={{
        screenReaderInstructions: { draggable: l.help },
        announcements: {
          onDragStart: ({ active }) => say(l.picked, cards, active.id),
          onDragOver: ({ active, over }) => (over ? say(l.moved, land(shown, active.id, over.id), active.id) : undefined),
          onDragEnd: ({ active, over }) => say(l.dropped, over ? land(shown, active.id, over.id) : shown, active.id),
          onDragCancel: ({ active }) => say(l.cancelled, cards, active.id),
        },
      }}
    >
      <div
        data-slot="kanban"
        role="region"
        aria-label={l.board}
        tabIndex={0}
        className={cn("relative flex w-full items-start gap-4 overflow-x-auto overscroll-x-contain pb-2 text-left", className)}
        {...props}
      >
        {columns.map((column) => {
          const own = inColumn(shown, column.id);
          const over = column.limit !== undefined && own.length > column.limit;
          return (
            <Column key={column.id} id={column.id} label={column.title} ids={own.map((card) => card.id)}>
              <div className="flex h-8 items-center gap-2 px-1">
                <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full", toneSolid[column.tone ?? "neutral"])} />
                <h3 className="min-w-0 truncate text-small font-semibold text-fg">{column.title}</h3>
                <span className={cn("text-caption tabular-nums", over ? "font-semibold text-danger" : "text-fg-muted")}>
                  <span aria-hidden="true">
                    {own.length}
                    {column.limit !== undefined && `/${column.limit}`}
                  </span>
                  <span className="sr-only">
                    {fill(l.count, { count: own.length })}
                    {over && `, ${l.over}`}
                  </span>
                </span>
                {onAdd && (
                  <IconButton size="sm" aria-label={fill(l.add, { column: column.title })} onClick={() => onAdd(column.id)} className="ml-auto text-fg-muted">
                    <PlusStrokeIcon aria-hidden="true" />
                  </IconButton>
                )}
              </div>
              <ul role="list" className="flex min-h-20 flex-col gap-2">
                {own.map((card) => (
                  <Item
                    key={card.id}
                    id={card.id}
                    onSelect={onCardSelect && (() => onCardSelect(card))}
                    menu={
                      <DropdownMenu modal={false}>
                        <DropdownMenuTrigger asChild>
                          <IconButton size="sm" aria-label={fill(l.menu, { name: card.title })} className="absolute top-1.5 right-1.5 size-7 text-fg-muted">
                            <DotsThreeHorizontalStrokeIcon aria-hidden="true" />
                          </IconButton>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="min-w-40">
                          <DropdownMenuLabel>{l.moveTo}</DropdownMenuLabel>
                          {columns
                            .filter((other) => other.id !== card.column)
                            .map((other) => (
                              <DropdownMenuItem key={other.id} onSelect={() => moveTo(card, other)}>
                                <span aria-hidden="true" className={cn("size-2 rounded-full", toneSolid[other.tone ?? "neutral"])} />
                                {other.title}
                              </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    }
                  >
                    {body(card)}
                  </Item>
                ))}
                {own.length === 0 && <li className="flex h-20 items-center justify-center rounded-md border border-dashed border-line-strong text-caption text-fg-muted">{l.empty}</li>}
              </ul>
            </Column>
          );
        })}
      </div>
      <DragOverlay>
        {heldCard && <div className={cn(CARD, "rotate-2 cursor-grabbing border-line-strong text-left shadow-lg")}>{body(heldCard)}</div>}
      </DragOverlay>
      <span role="status" className="sr-only">
        {said}
      </span>
    </DndContext>
  );
}

const CARD = "flex min-h-14 flex-col gap-2 rounded-md border border-line bg-bg p-3";

function Column({ id, label, ids, children }: { id: string; label: string; ids: string[]; children: ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <section ref={setNodeRef} aria-label={label} className={cn("flex w-68 shrink-0 flex-col gap-2 rounded-lg bg-surface p-2 transition-colors", isOver && "bg-muted")}>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        {children}
      </SortableContext>
    </section>
  );
}

function Item({ id, onSelect, menu, children }: { id: string; onSelect?: () => void; menu: ReactNode; children: ReactNode }) {
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({ id });
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }} className={cn("relative", isDragging && "opacity-40")}>
      <div
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        onClick={onSelect}
        onKeyDown={(event) => {
          if (event.key === "Enter" && onSelect && !isDragging) onSelect();
          else listeners?.onKeyDown?.(event);
        }}
        className={cn(CARD, "cursor-grab transition-colors select-none hover:border-line-strong")}
      >
        {children}
      </div>
      {menu}
    </li>
  );
}
