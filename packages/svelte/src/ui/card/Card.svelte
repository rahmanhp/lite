<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { type CardProps, cardVariants } from "./card";

  let { ref = $bindable(null), class: className, variant, children, ...rest }: WithRef<CardProps, "div"> = $props();
</script>

<div bind:this={ref} data-slot="card" class={cn(cardVariants({ variant }), className)} {...rest}>{@render children?.()}</div>
