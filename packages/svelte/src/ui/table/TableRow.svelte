<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLTableRowElement>, "tr"> = $props();
</script>

<tr
  bind:this={ref}
  data-slot="table-row"
  class={cn(
    "border-b border-line transition-colors last:border-b-0 data-[state=selected]:bg-muted [thead_&]:border-b [thead_&]:last:border-b",
    className,
  )}
  {...rest}
>
  {@render children?.()}
</tr>
