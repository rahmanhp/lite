<script lang="ts">
  import { Popover as PopoverPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { floatingPanel } from "../overlay-styles";
  import { AnchorContext } from "./popover";

  /** Figma `Web / Popover`: a Material/Overlay panel 8px from its trigger, padding 16, gap 12. */
  let {
    ref = $bindable(null),
    class: className,
    sideOffset = 8,
    align = "start",
    ...rest
  }: WithRef<PopoverPrimitive.ContentProps> = $props();

  const anchorOf = AnchorContext.get();
  const anchor = $derived(anchorOf().element);
</script>

<PopoverPrimitive.Portal>
  <PopoverPrimitive.Content
    bind:ref
    data-slot="popover-content"
    {sideOffset}
    {align}
    customAnchor={anchor}
    class={cn(floatingPanel, "flex w-65 flex-col gap-3 p-4", className)}
    {...rest}
  />
</PopoverPrimitive.Portal>
