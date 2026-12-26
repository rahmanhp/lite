<script lang="ts">
  import { Dialog as DialogPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  /** Figma Material/Scrim: `material-scrim` behind every modal, with no blur (blur is only for sticky bars). */
  let { ref = $bindable(null), class: className, ...rest }: WithRef<DialogPrimitive.OverlayProps> = $props();
</script>

<DialogPrimitive.Overlay
  bind:ref
  data-slot="dialog-overlay"
  class={cn("fixed inset-0 z-50 bg-material-scrim data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out", className)}
  {...rest}
/>
