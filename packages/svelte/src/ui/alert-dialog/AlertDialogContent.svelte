<script lang="ts">
  import { AlertDialog as AlertDialogPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { dialogVariants } from "../dialog";

  /** Figma `Web / Alert Dialog`: a 400px dialog that needs an answer; no close button, Esc cancels. */
  let { ref = $bindable(null), class: className, onOpenAutoFocus, ...rest }: WithRef<AlertDialogPrimitive.ContentProps> = $props();
</script>

<AlertDialogPrimitive.Portal>
  <AlertDialogPrimitive.Overlay
    class="fixed inset-0 z-50 bg-material-scrim data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out"
  />
  <AlertDialogPrimitive.Content
    bind:ref
    data-slot="alert-dialog-content"
    class={cn(dialogVariants({ size: "sm" }), "gap-3", className)}
    onOpenAutoFocus={(event) => {
      onOpenAutoFocus?.(event);
      const cancel = ref?.querySelector<HTMLElement>("[data-alert-dialog-cancel]");
      if (event.defaultPrevented || !cancel) return;
      // The safe answer is the one that Enter gives.
      event.preventDefault();
      cancel.focus({ preventScroll: true });
    }}
    {...rest}
  />
</AlertDialogPrimitive.Portal>
