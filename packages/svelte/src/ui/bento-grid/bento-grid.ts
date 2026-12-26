import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export const COLUMNS = { 1: "", 2: "@sm:col-span-2", 3: "@sm:col-span-2 @md:col-span-3" };

export const ROWS = { 1: "", 2: "@sm:row-span-2" };

export type BentoCardProps = Omit<HTMLAttributes<HTMLElement>, "title"> & {
  title: RenderNode;
  description?: RenderNode;
  icon?: RenderNode;
  /** How many columns and rows the card takes, when there is space for them. */
  columns?: 1 | 2 | 3;
  rows?: 1 | 2;
  /** Makes the whole card a link. */
  href?: string;
};
