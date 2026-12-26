import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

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
  content: RenderNode;
};

export type SwipeDeckProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  /** What people decide about, such as "Photos to keep". */
  "aria-label": string;
  cards: SwipeCard[];
  onSwipe?: (card: SwipeCard, side: SwipeSide) => void;
  onUndo?: (card: SwipeCard) => void;
  /** Shown when all cards are gone. */
  empty?: RenderNode;
  /** The icons of the two buttons: a cross and a heart if left out. */
  icons?: { left: RenderNode; right: RenderNode };
  labels?: Partial<typeof LABELS>;
};

/** How far a card goes before it counts, in pixels. */
export const FAR = 96;
