<script lang="ts">
  import { Tabs as TabsPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { StyleContext, TRIGGER } from "./tabs";

  let { ref = $bindable(null), class: className, ...rest }: WithRef<TabsPrimitive.TriggerProps> = $props();

  const styleOf = StyleContext.get();
  const variant = $derived(styleOf());
</script>

<TabsPrimitive.Trigger
  bind:ref
  data-slot="tabs-trigger"
  class={cn(
    "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 text-small font-semibold whitespace-nowrap text-fg-muted transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4",
    TRIGGER[variant],
    className,
  )}
  {...rest}
/>
