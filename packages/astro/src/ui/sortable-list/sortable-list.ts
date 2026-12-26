import type { Content } from "@/lib/content";
import { DRAG_LABELS } from "../data-utils/data-utils";

export const LABELS = { ...DRAG_LABELS, up: "Move {name} up", down: "Move {name} down" };
export type SortableItem = {
  id: string;
  /** The name: shown on the row and read out while it moves. */
  label: string;
  detail?: string;
  icon?: Content;
  disabled?: boolean;
};
