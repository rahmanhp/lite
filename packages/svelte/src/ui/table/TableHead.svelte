<script lang="ts">
  import type { HTMLThAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLThAttributes, "th"> = $props();
</script>

<th
  bind:this={ref}
  data-slot="table-head"
  class={cn("h-10 px-4 text-left align-middle text-caption font-medium whitespace-nowrap text-fg-muted", className)}
  {...rest}
>
  {@render children?.()}
</th>
