<script lang="ts">
  import { ScrollArea as ScrollAreaPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import ScrollBar from "./ScrollBar.svelte";

  /**
   * Figma `Web / Scroll Area`: content that scrolls inside a fixed box, with a thin `line-strong` thumb. The viewport
   * takes keyboard focus so it can be scrolled without a mouse; name it with `aria-label` when it holds a list.
   */
  let { class: className, "aria-label": ariaLabel, children, ...rest }: ScrollAreaPrimitive.RootProps = $props();
</script>

<ScrollAreaPrimitive.Root data-slot="scroll-area" class={cn("relative overflow-hidden", className)} {...rest}>
  <ScrollAreaPrimitive.Viewport
    tabindex={0}
    role={ariaLabel ? "region" : undefined}
    aria-label={ariaLabel}
    class="size-full rounded-[inherit] focus-visible:-outline-offset-2"
  >
    {@render children?.()}
  </ScrollAreaPrimitive.Viewport>
  <ScrollBar orientation="vertical" />
  <ScrollBar orientation="horizontal" />
  <ScrollAreaPrimitive.Corner />
</ScrollAreaPrimitive.Root>
