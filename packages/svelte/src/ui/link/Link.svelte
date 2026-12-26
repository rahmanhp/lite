<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { type LinkProps, linkVariants } from "./link";

  let { ref = $bindable(null), class: className, tone, child, children, ...rest }: WithRef<LinkProps, "a"> = $props();

  const attrs = $derived({ "data-slot": "link", class: cn(linkVariants({ tone }), className), ...rest });
</script>

{#if child}
  {@render child({ props: attrs })}
{:else}
  <a bind:this={ref} {...attrs}>{@render children?.()}</a>
{/if}
