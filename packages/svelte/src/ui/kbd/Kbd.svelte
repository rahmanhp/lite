<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { type KbdProps, kbdVariants } from "./kbd";

  let { ref = $bindable(null), class: className, size, children, ...rest }: WithRef<KbdProps, "kbd"> = $props();
</script>

<kbd bind:this={ref} data-slot="kbd" class={cn(kbdVariants({ size }), className)} {...rest}>{@render children?.()}</kbd>
