import type { Snippet } from "svelte";
import type { HTMLAttributes, HTMLButtonAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export type DockProps = HTMLAttributes<HTMLElement> & {
  /** Names the dock for screen readers. */
  "aria-label": string;
  /** How much the item under the mouse grows: 1 turns it off. */
  magnify?: number;
};

/** How far from the mouse, in item widths, the items still grow. */
export const REACH = 2.5;

export type DockItemOwnProps = {
  label: string;
  /** The page or app that is open now. */
  active?: boolean;
  /** A count on the corner of the icon. */
  badge?: RenderNode;
  /** Use the child (a link) as the item; put the icon in it. */
  child?: Snippet<[{ props: Record<string, unknown> }]>;
};

export type DockItemProps = Omit<HTMLButtonAttributes, "aria-label"> & DockItemOwnProps;
