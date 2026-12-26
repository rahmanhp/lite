import type { LiteIcon } from "@liteds/icons-svelte";
import type { Component, Snippet } from "svelte";

/**
 * What a part can hold: text, or a snippet for anything more. A snippet that needs a value comes with it, for lists:
 * `meta: [meta, card]`. `<Render node={…} />` shows it.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type RenderNode = string | number | Snippet | readonly [Snippet<[any]>, unknown] | boolean | null | undefined;

/** An icon from Lite Icons, or a component of your own that takes the attributes of an `<svg>`. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type IconComponent = typeof LiteIcon | Component<any>;

type Elements = HTMLElementTagNameMap & Omit<SVGElementTagNameMap, keyof HTMLElementTagNameMap>;

/** Adds `bind:ref`, the element itself: `WithRef<InputProps, "input">`. */
export type WithRef<T, Tag extends keyof Elements | null = null> = T & {
  ref?: (Tag extends keyof Elements ? Elements[Tag] : HTMLElement) | null;
};

/** What `asChild` is in React: a snippet that gets the props for an element of your own. */
export type ChildSnippet = Snippet<[{ props: Record<string, unknown> }]>;
