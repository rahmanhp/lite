/** @jsxImportSource preact */
import { dotsThreeHorizontalStrokeIcon, plusStrokeIcon } from "@liteds/icons";
import { useRef, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";
import { useDrag } from "@/lib/primitives/drag";
import type { ComponentProps } from "@/lib/props";
import { toneSolid } from "../data-utils/data-utils";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "../dropdown-menu/preact";
import { IconButton } from "../icon-button/preact";
import { fill } from "../input-utils/input-utils";
import { useControlled } from "../input-utils/preact";
import { CARD, type KanbanCard, type KanbanColumn, LABELS } from "./kanban";

const DotsThreeHorizontalStrokeIcon = createIcon(dotsThreeHorizontalStrokeIcon);
const PlusStrokeIcon = createIcon(plusStrokeIcon);

export type KanbanProps<Card extends KanbanCard> = Omit<ComponentProps<"div">, "children" | "onChange" | "ref"> & {
  columns: KanbanColumn[];
  /** All cards, in the order they have in their columns. */
  cards?: Card[];
  defaultCards?: Card[];
  onCardsChange?: (cards: Card[]) => void;
  /** The content of a card, in place of the title and `meta`. */
  renderCard?: (card: Card) => Content;
  onCardSelect?: (card: Card) => void;
  /** Adds a + button to each column. */
  onAdd?: (column: string) => void;
  labels?: Partial<typeof LABELS>;
};

/** Puts a card in a column, at a place among its other cards or at the end. */
function put<Card extends KanbanCard>(cards: Card[], id: string, column: string, index = Infinity) {
  const card = cards.find((item) => item.id === id);
  if (!card) return cards;
  const rest = cards.filter((item) => item.id !== id);
  const before = rest.filter((item) => item.column === column)[index];
  const at = before ? rest.indexOf(before) : rest.length;
  return [...rest.slice(0, at), card.column === column ? card : { ...card, column }, ...rest.slice(at)];
}
const inColumn = <Card extends KanbanCard>(cards: Card[], column: string) => cards.filter((card) => card.column === column);
/** Whether two boards look the same: the same cards in the same places. */
const isSame = (a: KanbanCard[], b: KanbanCard[], columns: KanbanColumn[]) =>
  columns.every(({ id }) => inColumn(a, id).map((card) => card.id).join("\n") === inColumn(b, id).map((card) => card.id).join("\n"));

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
  const root = useRef<HTMLDivElement>(null);
  const [cards, setCards] = useControlled(cardsProp, defaultCards, onCardsChange);
  // While a card is held, the board shows where it would land; the page hears about it at the drop.
  const [draft, setDraft] = useState<Card[] | null>(null);
  const [said, setSaid] = useState("");
  const shown = draft ?? cards;
  const latest = useRef(shown);
  latest.current = shown;

  const say = (text: string, list: Card[], id: string) => {
    const card = list.find((item) => item.id === id);
    if (!card) return "";
    const own = inColumn(list, card.column);
    return fill(text, {
      name: card.title,
      column: columns.find((column) => column.id === card.column)?.title ?? "",
      position: own.indexOf(card) + 1,
      total: own.length,
    });
  };
  const drag = useDrag({
    root,
    words: l,
    say: (text, id) => say(text, latest.current, id),
    copy: (item) => {
      const copy = item.querySelector("[data-kanban-card]")!.cloneNode(true) as HTMLElement;
      copy.className = cn(CARD, "rotate-2 cursor-grabbing border-line-strong text-left text-fg shadow-lg");
      return copy;
    },
    onPlace: (id, column, index) => {
      const next = put(latest.current, id, column, index);
      if (!isSame(next, latest.current, columns)) setDraft((latest.current = next));
    },
    onDrop: () => {
      if (!isSame(latest.current, cards, columns)) setCards(latest.current);
      setDraft(null);
    },
    onCancel: () => setDraft(null),
  });
  const moveTo = (card: Card, column: KanbanColumn) => {
    const next = put(cards, card.id, column.id);
    setCards(next);
    setSaid(say(l.dropped, next, card.id));
  };
  const heldIn = shown.find((card) => card.id === drag.held)?.column;

  return (
    <>
      <div
        ref={root}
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
            <section
              key={column.id}
              data-drag-list={column.id}
              aria-label={column.title}
              className={cn("flex w-68 shrink-0 flex-col gap-2 rounded-lg bg-surface p-2 transition-colors", heldIn === column.id && "bg-muted")}
            >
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
                {own.map((card) => {
                  const handle = drag.handle(card.id);
                  return (
                    <li key={card.id} data-drag-item={card.id} className={cn("relative", drag.held === card.id && "opacity-40")}>
                      <div
                        {...handle}
                        data-kanban-card=""
                        onClick={onCardSelect && (() => onCardSelect(card))}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" && onCardSelect && drag.held !== card.id) onCardSelect(card);
                          else handle.onKeyDown(event);
                        }}
                        className={cn(CARD, "cursor-grab transition-colors select-none hover:border-line-strong")}
                      >
                        {renderCard ? (
                          renderCard(card)
                        ) : (
                          <>
                            <span className="pr-7 text-small font-medium text-fg">{card.title}</span>
                            {card.meta && <span className="flex flex-wrap items-center gap-2 text-caption text-fg-muted">{card.meta}</span>}
                          </>
                        )}
                      </div>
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
                    </li>
                  );
                })}
                {own.length === 0 && <li className="flex h-20 items-center justify-center rounded-md border border-dashed border-line-strong text-caption text-fg-muted">{l.empty}</li>}
              </ul>
            </section>
          );
        })}
      </div>
      {drag.status}
      <span role="status" className="sr-only">
        {said}
      </span>
    </>
  );
}
