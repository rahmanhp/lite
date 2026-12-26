import type { Snippet } from "svelte";
import type { HTMLAnchorAttributes } from "svelte/elements";

export type PaginationLinkProps = HTMLAnchorAttributes & { isActive?: boolean; child?: Snippet<[{ props: Record<string, unknown> }]> };
