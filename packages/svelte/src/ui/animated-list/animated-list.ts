import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";

export type AnimatedListProps<T> = Omit<HTMLAttributes<HTMLUListElement>, "children"> & {
  items: readonly T[];
  /** The key of an item. Without it the place in the list is the key, which only fits a list that never changes. */
  getKey?: (item: T, index: number) => string | number;
  /** Shows one item. */
  children: Snippet<[T, number]>;
  /** Milliseconds between two items. Leave it out to show what is there, and only move in new ones. */
  interval?: number;
  /** New items come in at the top, or at the bottom. */
  from?: "top" | "bottom";
};
