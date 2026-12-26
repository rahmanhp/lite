import type { HTMLAttributes, HTMLButtonAttributes } from "svelte/elements";

export const LABELS = { progress: "Reading progress", top: "Back to top" };

export type ScrollProgressProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** The area that scrolls. Leave it out for the page. */
  target?: HTMLElement | null;
  labels?: Partial<typeof LABELS>;
};

export type ScrollToTopProps = Omit<HTMLButtonAttributes, "children"> & {
  target?: HTMLElement | null;
  /** It shows once this share of the way is scrolled, from 0 to 1. */
  showAfter?: number;
  labels?: Partial<typeof LABELS>;
};

export const RADIUS = 20;

export const ROUND = 2 * Math.PI * RADIUS;
