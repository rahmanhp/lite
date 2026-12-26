<script lang="ts">
  import { CancelStrokeIcon } from "@liteds/icons-svelte";
  import { Dialog as DialogPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { iconButtonVariants } from "../icon-button";
  import { type DialogContentProps, DialogPortal, dialogVariants } from "./dialog";
  import DialogOverlay from "./DialogOverlay.svelte";

  let { ref = $bindable(null), class: className, size, closeLabel, children, ...rest }: WithRef<DialogContentProps> = $props();
</script>

<DialogPortal>
  <DialogOverlay />
  <DialogPrimitive.Content bind:ref data-slot="dialog-content" class={cn(dialogVariants({ size }), className)} {...rest}>
    {@render children?.()}
    {#if closeLabel}
      <DialogPrimitive.Close
        aria-label={closeLabel}
        class={cn(iconButtonVariants({ variant: "ghost", size: "sm" }), "absolute top-6 right-6")}
      >
        <CancelStrokeIcon aria-hidden="true" />
      </DialogPrimitive.Close>
    {/if}
  </DialogPrimitive.Content>
</DialogPortal>
