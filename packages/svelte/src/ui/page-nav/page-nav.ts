import type { HTMLAttributes } from "svelte/elements";

export type PageNavItem = { id: string; label: string };

/** How far the page must scroll (px) before an open floating list closes. */
export const SCROLL_SLOP = 16;

export type PageNavProps = {
  items: PageNavItem[];
  /** Visible title and accessible name, e.g. "On this page". */
  label: string;
  /** Classes for the inline list (wide screens). */
  class?: string;
  /** Classes for the floating card (up to 1024px), e.g. to place it somewhere other than the bottom of the viewport. */
  barClassName?: string;
};

// The list grows upward out of the bar (height only) and shrinks back into it. Visibility flips at the end of the
// close, so the closed list is never focusable or read out.
export const OPEN = "height var(--duration-slow) var(--ease-in-out), visibility 0s";

export const CLOSE = "height var(--duration-slow) var(--ease-in-out), visibility 0s linear var(--duration-slow)";

export type PageNavBarProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  items: PageNavItem[];
  label: string;
  active: string;
};
