<script lang="ts">
  import type { HTMLLiAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  /** A thin line between two groups of items. */
  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLLiAttributes, "li"> = $props();
</script>

<li bind:this={ref} aria-hidden="true" class={cn("mx-1 h-8 w-px shrink-0 self-center bg-line", className)} {...rest}>
  {@render children?.()}
</li>
