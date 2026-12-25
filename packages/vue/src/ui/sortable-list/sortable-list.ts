import type { VNodeChild } from "vue";
import { DRAG_LABELS } from "../data-utils";

export const LABELS = { ...DRAG_LABELS, up: "Move {name} up", down: "Move {name} down" };

export type SortableItem = {
  id: string;
  /** The name: shown on the row and read out while it moves. */
  label: string;
  detail?: string;
  icon?: VNodeChild;
  disabled?: boolean;
};
