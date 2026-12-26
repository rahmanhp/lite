<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  /** Title row; leaves room for the close button. */
  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLDivElement>, "div"> = $props();
</script>

<div bind:this={ref} data-slot="dialog-header" class={cn("flex min-h-8 flex-col gap-2 pr-10", className)} {...rest}>
  {@render children?.()}
</div>
