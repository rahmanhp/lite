import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export const LABELS = { loading: "Working on it", done: "Done" };

export type SwipeToConfirmProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** What the swipe does, such as "Swipe to pay $24.00". */
  label: string;
  /** Return a promise to show a spinner until it settles. When it fails, the handle goes back. */
  onConfirm: () => void | Promise<unknown>;
  /** The icon on the handle. */
  icon?: RenderNode;
  disabled?: boolean;
  labels?: Partial<typeof LABELS>;
};

/** The handle and the space around it, in pixels. */
export const HANDLE = 46;

export const PAD = 4;

/** How much of the way counts as all of it. */
export const ENOUGH = 0.9;
