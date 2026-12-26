<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAnchorAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let {
    ref = $bindable(null),
    class: className,
    child,
    children,
    ...rest
  }: WithRef<HTMLAnchorAttributes & { child?: Snippet<[{ props: Record<string, unknown> }]> }, "a"> = $props();

  const attrs = $derived({ "data-slot": "breadcrumb-link", class: cn("rounded-sm transition-colors hover:text-fg", className), ...rest });
</script>

{#if child}
  {@render child({ props: attrs })}
{:else}
  <a bind:this={ref} {...attrs}>{@render children?.()}</a>
{/if}
