<script lang="ts">
  import type { HTMLAnchorAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import type { PaginationLinkProps } from "./pagination";

  /** A 32px page number; the current one gets a `line` border on `bg` and `aria-current="page"`. */
  let { ref = $bindable(null), class: className, isActive, child, children, ...rest }: WithRef<PaginationLinkProps, "a"> = $props();

  const attrs = $derived({
    "data-slot": "pagination-link",
    "aria-current": isActive ? "page" : undefined,
    class: cn(
      "inline-flex size-8 items-center justify-center rounded-md border border-transparent text-small font-semibold text-fg-muted transition-colors hover:bg-muted hover:text-fg aria-[current=page]:border-line aria-[current=page]:bg-bg aria-[current=page]:text-fg",
      className,
    ),
    ...rest,
  });
</script>

{#if child}
  {@render child({ props: attrs })}
{:else}
  <a bind:this={ref} {...attrs as HTMLAnchorAttributes}>{@render children?.()}</a>
{/if}
