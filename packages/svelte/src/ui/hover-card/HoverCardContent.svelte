<script lang="ts">
  import { LinkPreview as HoverCardPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  /** Figma `Web / Hover Card`: a 300px `bg` card with `line` border and Elevation/md; extra detail, never essential. */
  let { ref = $bindable(null), class: className, sideOffset = 8, ...rest }: WithRef<HoverCardPrimitive.ContentProps> = $props();
</script>

<HoverCardPrimitive.Portal>
  <HoverCardPrimitive.Content
    bind:ref
    data-slot="hover-card-content"
    {sideOffset}
    class={cn(
      "z-50 flex w-75 flex-col gap-3 rounded-lg border border-line bg-bg p-4 text-fg shadow-md outline-none data-[state=open]:animate-pop-in data-[state=closed]:animate-pop-out",
      className,
    )}
    {...rest}
  />
</HoverCardPrimitive.Portal>
