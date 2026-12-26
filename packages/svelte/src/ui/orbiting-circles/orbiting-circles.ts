import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export type OrbitingCirclesProps = HTMLAttributes<HTMLDivElement> & {
  /** What stands in the middle, such as a logo. */
  center?: RenderNode;
};

export type OrbitRingProps<T> = Omit<HTMLAttributes<HTMLUListElement>, "children"> & {
  /** What goes round, each drawn by `children`: `{#snippet children(item)}…{/snippet}`. */
  items: readonly T[];
  children: Snippet<[item: T, index: number]>;
  /** From the middle to the ring, as a share of the width of the stage: up to 45. */
  radius?: number;
  /** Seconds for one round. */
  duration?: number;
  reverse?: boolean;
  /** Draws the ring. */
  line?: boolean;
};
