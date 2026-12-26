<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLTableSectionElement>, "tfoot"> = $props();
</script>

<tfoot bind:this={ref} data-slot="table-footer" class={cn("border-t border-line bg-surface font-medium", className)} {...rest}>
  {@render children?.()}
</tfoot>
