import type { Snippet } from "svelte";
import type { HTMLAttributes, HTMLButtonAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export type BottomTabBarProps = HTMLAttributes<HTMLElement> & {
  /** Names the bar for screen readers, such as "Main". */
  "aria-label": string;
};

export type BottomTabBarItemProps = Omit<HTMLButtonAttributes, "children"> & {
  label: string;
  /** The icon: use the Stroke style. */
  icon: RenderNode;
  /** The icon of the open place: the same one in the Solid style. */
  activeIcon?: RenderNode;
  active?: boolean;
  /** A count on the icon; `true` shows a dot only. */
  badge?: RenderNode;
  /** What the badge means for screen readers, such as "3 new messages". */
  badgeLabel?: string;
  /** A link or another element of your own as the tab: `<a href="/" {...props}>{@render children()}</a>`. */
  child?: Snippet<[{ props: Record<string, unknown>; children: Snippet }]>;
};
