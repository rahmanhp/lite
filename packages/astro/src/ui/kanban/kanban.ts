import type { Content } from "@/lib/content";
import { type DataTone, DRAG_LABELS } from "../data-utils/data-utils";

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
  meta?: Content;
};
export const CARD = "flex min-h-14 flex-col gap-2 rounded-md border border-line bg-bg p-3";
