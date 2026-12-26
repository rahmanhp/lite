<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  /** Text actions under the description (Body/Small Medium, 6px above). */
  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLDivElement>, "div"> = $props();
</script>

<div bind:this={ref} data-slot="alert-actions" class={cn("flex gap-3 pt-1.5 text-small font-medium", className)} {...rest}>
  {@render children?.()}
</div>
