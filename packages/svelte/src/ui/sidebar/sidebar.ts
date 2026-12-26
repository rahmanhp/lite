import type { Snippet } from "svelte";
import type { HTMLAnchorAttributes, HTMLAttributes } from "svelte/elements";

export type SidebarProps = HTMLAttributes<HTMLElement> & {
  /** Collapsed shows icons only (64px); labels stay for screen readers. */
  collapsed?: boolean;
};

export type SidebarItemProps = HTMLAnchorAttributes & { child?: Snippet<[{ props: Record<string, unknown> }]>; active?: boolean };
