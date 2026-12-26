<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  /** Wraps an item's text so it hides visually (not from screen readers) when the sidebar is collapsed. */
  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLSpanElement>, "span"> = $props();
</script>

<span bind:this={ref} data-slot="sidebar-label" class={cn("truncate group-data-[collapsed]/sidebar:sr-only", className)} {...rest}>
  {@render children?.()}
</span>
