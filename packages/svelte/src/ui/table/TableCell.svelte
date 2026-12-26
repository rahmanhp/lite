<script lang="ts">
  import type { HTMLTdAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLTdAttributes, "td"> = $props();
</script>

<td bind:this={ref} data-slot="table-cell" class={cn("h-12 px-4 align-middle whitespace-nowrap", className)} {...rest}>
  {@render children?.()}
</td>
