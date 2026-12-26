import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";

export const LABELS = {
  /** The name of the bar for screen readers. */
  bar: "Actions for the selection",
  selected: "{count} selected",
  clear: "Clear selection",
};

export const POSITIONS = {
  fixed: "fixed bottom-6 left-1/2 z-40 -translate-x-1/2",
  absolute: "absolute bottom-4 left-1/2 z-10 -translate-x-1/2",
  static: "",
} as const;

export type ActionBarProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** How many things are selected. The bar shows from 1 on. */
  count: number;
  /** Called by the × and by Escape in the bar. */
  onClear: () => void;
  /** At the bottom of the window, of the nearest `relative` parent, or in the flow. */
  position?: keyof typeof POSITIONS;
  /** The actions: ghost Buttons, size sm. */
  children: Snippet;
  labels?: Partial<typeof LABELS>;
};
