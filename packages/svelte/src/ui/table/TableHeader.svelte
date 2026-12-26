<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLTableSectionElement>, "thead"> = $props();
</script>

<thead bind:this={ref} data-slot="table-header" class={cn("bg-surface", className)} {...rest}>
  {@render children?.()}
</thead>
