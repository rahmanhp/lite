<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLDivElement>, "div"> = $props();
</script>

<div bind:this={ref} class={cn("flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end", className)} {...rest}>
  {@render children?.()}
</div>
