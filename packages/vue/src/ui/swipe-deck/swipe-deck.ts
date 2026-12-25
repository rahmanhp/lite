import type { VNodeChild } from "vue";

export const LABELS = {
  left: "No",
  right: "Yes",
  undo: "Undo",
  remaining: "{count} left",
  done: "That was the last one",
  chose: "{name}: {choice}",
};

export type SwipeSide = "left" | "right";

export type SwipeCard = {
  id: string;
  /** The name, read out with the choice. */
  label: string;
  content: VNodeChild;
};

/** How far a card goes before it counts, in pixels. */
export const FAR = 96;
