import type { Snippet } from "svelte";
import type { HTMLOlAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";
import { DRAG_LABELS } from "../data-utils";

export const LABELS = { ...DRAG_LABELS, up: "Move {name} up", down: "Move {name} down" };

export type SortableItem = {
  id: string;
  /** The name: shown on the row and read out while it moves. */
  label: string;
  detail?: string;
  icon?: RenderNode;
  disabled?: boolean;
};

export type SortableListProps<Item extends SortableItem> = Omit<HTMLOlAttributes, "onchange" | "defaultValue" | "children"> & {
  items?: Item[];
  defaultItems?: Item[];
  onItemsChange?: (items: Item[]) => void;
  /** The content of a row, in place of the icon, label and detail. */
  renderItem?: Snippet<[item: Item, index: number]>;
  /** Up and down buttons, for people who can't drag. Turn them off only when there is another way to set the order. */
  moveButtons?: boolean;
  labels?: Partial<typeof LABELS>;
};
