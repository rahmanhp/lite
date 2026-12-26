<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLHeadingElement>, "h3"> = $props();
</script>

<h3 bind:this={ref} data-slot="empty-state-title" class={cn("text-h5 text-fg", className)} {...rest}>{@render children?.()}</h3>
