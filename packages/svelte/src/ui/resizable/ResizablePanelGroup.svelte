<script lang="ts">
  import { PaneGroup } from "paneforge";
  import { cn } from "@/lib/cn";
  import { OrientationContext, type ResizablePanelGroupProps } from "./resizable";

  /** Figma `Web / Resizable`: panels split by a 1px `line` handle with a small grip. Sizes are percentages. */
  let { ref = $bindable(null), orientation = "horizontal", class: className, ...rest }: ResizablePanelGroupProps = $props();

  OrientationContext.set(() => orientation);
</script>

<PaneGroup bind:ref data-slot="resizable-panel-group" direction={orientation} class={cn("size-full", className)} {...rest} />
