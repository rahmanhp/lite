<script lang="ts">
  import { PaneResizer } from "paneforge";
  import { cn } from "@/lib/cn";
  import { OrientationContext, type ResizableHandleProps } from "./resizable";

  let { ref = $bindable(null), class: className, withHandle = true, ...rest }: ResizableHandleProps = $props();

  // The line runs across the direction of the panels.
  const orientationOf = OrientationContext.get();
</script>

<PaneResizer
  bind:ref
  aria-orientation={orientationOf() === "vertical" ? "horizontal" : "vertical"}
  data-slot="resizable-handle"
  class={cn(
    "relative flex items-center justify-center bg-line focus-visible:-outline-offset-1 aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full aria-[orientation=vertical]:w-px",
    className,
  )}
  {...rest}
>
  {#if withHandle}
    <span
      aria-hidden="true"
      class="z-10 block h-5 w-3 shrink-0 rounded-sm border border-line bg-surface in-aria-[orientation=horizontal]:h-3 in-aria-[orientation=horizontal]:w-5"
    ></span>
  {/if}
</PaneResizer>
