import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";
import { type DataTone, DRAG_LABELS } from "../data-utils";

export const LABELS = {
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
  meta?: RenderNode;
};

export type KanbanProps<Card extends KanbanCard> = Omit<HTMLAttributes<HTMLDivElement>, "children" | "onchange"> & {
  columns: KanbanColumn[];
  /** All cards, in the order they have in their columns. */
  cards?: Card[];
  defaultCards?: Card[];
  onCardsChange?: (cards: Card[]) => void;
  /** The content of a card, in place of the title and `meta`. */
  renderCard?: Snippet<[card: Card]>;
  onCardSelect?: (card: Card) => void;
  /** Adds a + button to each column. */
  onAdd?: (column: string) => void;
  labels?: Partial<typeof LABELS>;
};

/** Puts a card in a column, before another card or at the end. */
export function put<Card extends KanbanCard>(cards: Card[], id: string, column: string, before?: string) {
  const card = cards.find((item) => item.id === id);
  if (!card) return cards;
  const rest = cards.filter((item) => item.id !== id);
  const at = before === undefined ? -1 : rest.findIndex((item) => item.id === before);
  const next = { ...card, column };
  return at < 0 ? [...rest, next] : [...rest.slice(0, at), next, ...rest.slice(at)];
}

export const CARD = "flex min-h-14 flex-col gap-2 rounded-md border border-line bg-bg p-3";
