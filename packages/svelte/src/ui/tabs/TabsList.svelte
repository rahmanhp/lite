<script lang="ts">
  import { Tabs as TabsPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { LIST, StyleContext, type TabsStyle } from "./tabs";

  /**
   * Figma `Web / Tabs`: Line (2px `fg` underline on the selected tab) or Pill (selected tab on `bg` over `muted`).
   * Tabs draw no focus ring or tint: Radix focuses a tab on click too (so `:focus-visible` matches a mouse click), and
   * focus moves with the selection, so the selected tab's underline or pill already marks where the keyboard is.
   */
  let {
    ref = $bindable(null),
    class: className,
    variant = "line",
    ...rest
  }: WithRef<TabsPrimitive.ListProps & { variant?: TabsStyle }> = $props();

  StyleContext.set(() => variant);
</script>

<TabsPrimitive.List bind:ref data-slot="tabs-list" class={cn(LIST[variant], className)} {...rest} />
