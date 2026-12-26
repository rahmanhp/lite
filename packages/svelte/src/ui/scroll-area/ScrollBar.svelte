<script lang="ts">
  import { ScrollArea as ScrollAreaPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let {
    ref = $bindable(null),
    class: className,
    orientation = "vertical",
    ...rest
  }: WithRef<ScrollAreaPrimitive.ScrollbarProps> = $props();
</script>

<ScrollAreaPrimitive.Scrollbar
  bind:ref
  data-slot="scroll-area-scrollbar"
  {orientation}
  class={cn(
    "flex touch-none p-px transition-colors select-none data-[orientation=horizontal]:h-2.5 data-[orientation=horizontal]:flex-col data-[orientation=vertical]:h-full data-[orientation=vertical]:w-2.5",
    className,
  )}
  {...rest}
>
  <ScrollAreaPrimitive.Thumb class="relative flex-1 rounded-full bg-line-strong" />
</ScrollAreaPrimitive.Scrollbar>
