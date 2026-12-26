<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLDivElement>, "div"> = $props();
</script>

<div bind:this={ref} data-slot="alert-description" class={cn("text-small text-fg-muted", className)} {...rest}>{@render children?.()}</div>
