<script lang="ts">
  import { Tooltip as TooltipPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  /** Figma `Web / Tooltip`: inverted (`fg` background, `bg` text), Caption Medium, radius md, with an arrow. */
  let { ref = $bindable(null), class: className, sideOffset = 4, children, ...rest }: WithRef<TooltipPrimitive.ContentProps> = $props();
</script>

<TooltipPrimitive.Portal>
  <TooltipPrimitive.Content
    bind:ref
    data-slot="tooltip-content"
    {sideOffset}
    class={cn(
      "z-50 rounded-md bg-fg px-2 py-1 text-caption font-medium text-bg data-[state=closed]:animate-fade-out data-[state=delayed-open]:animate-fade-in data-[state=instant-open]:animate-fade-in",
      className,
    )}
    {...rest}
  >
    {@render children?.()}
    <TooltipPrimitive.Arrow width={10} height={6} class="fill-fg" />
  </TooltipPrimitive.Content>
</TooltipPrimitive.Portal>
