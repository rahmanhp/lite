<script lang="ts">
  import { Toolbar as ToolbarPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import type { FloatingToolbarButtonProps } from "./floating-toolbar";

  /** A tool: an icon with an `aria-label`, or an icon with a short text. */
  let { ref = $bindable(null), pressed, class: className, ...rest }: WithRef<FloatingToolbarButtonProps> = $props();
</script>

<ToolbarPrimitive.Button
  bind:ref
  data-slot="floating-toolbar-button"
  aria-pressed={pressed}
  class={cn(
    "inline-flex h-8 min-w-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md px-2 text-small font-medium whitespace-nowrap transition-colors hover:bg-muted focus-visible:-outline-offset-2 disabled:pointer-events-none disabled:opacity-50 aria-pressed:bg-primary-subtle aria-pressed:text-link [&_svg]:size-4 [&_svg]:shrink-0",
    className,
  )}
  {...rest}
/>
