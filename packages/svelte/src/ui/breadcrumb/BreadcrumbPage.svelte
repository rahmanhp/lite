<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  /** The current page: `fg`, semibold, `aria-current="page"`. */
  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLSpanElement>, "span"> = $props();
</script>

<span bind:this={ref} data-slot="breadcrumb-page" aria-current="page" class={cn("font-semibold text-fg", className)} {...rest}>
  {@render children?.()}
</span>
