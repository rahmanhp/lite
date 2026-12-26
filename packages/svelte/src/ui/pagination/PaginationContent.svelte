<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLUListElement>, "ul"> = $props();
</script>

<ul bind:this={ref} data-slot="pagination-content" class={cn("flex flex-wrap items-center gap-1", className)} {...rest}>
  {@render children?.()}
</ul>
