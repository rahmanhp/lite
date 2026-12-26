<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLDivElement>, "div"> = $props();
</script>

<div
  bind:this={ref}
  data-slot="empty-state-icon"
  aria-hidden="true"
  class={cn("flex size-12 items-center justify-center rounded-full bg-muted text-fg-muted [&_svg]:size-6", className)}
  {...rest}
>
  {@render children?.()}
</div>
