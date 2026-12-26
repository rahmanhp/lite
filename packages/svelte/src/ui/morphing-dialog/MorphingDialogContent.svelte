<script lang="ts">
  import { CancelStrokeIcon } from "@liteds/icons-svelte";
  import { Dialog as DialogPrimitive } from "bits-ui";
  import { fade } from "svelte/transition";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { iconButtonVariants } from "../icon-button";
  import { grow, InDialog, Morph, type MorphingDialogContentProps } from "./morphing-dialog";

  /** The dialog the card turns into. It needs a MorphingDialogTitle. */
  let {
    ref = $bindable(null),
    closeLabel = "Close",
    class: className,
    children,
    ...rest
  }: WithRef<MorphingDialogContentProps, "div"> = $props();

  const card = Morph.get()();
  InDialog.set(() => () => ref);
</script>

<DialogPrimitive.Portal>
  <DialogPrimitive.Overlay forceMount>
    {#snippet child({ props, open })}
      {#if open}
        <div {...props} transition:fade={{ duration: 200 }} class="fixed inset-0 z-50 bg-material-scrim"></div>
      {/if}
    {/snippet}
  </DialogPrimitive.Overlay>
  <DialogPrimitive.Content forceMount>
    {#snippet child({ props, open })}
      {#if open}
        <div class="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            {...props}
            bind:this={ref}
            transition:grow|global={{ card: card.element }}
            data-slot="morphing-dialog-content"
            style="border-radius: 12px"
            class={cn(
              "pointer-events-auto relative flex max-h-full w-full max-w-120 flex-col overflow-y-auto border border-line bg-bg text-fg shadow-lg outline-none",
              className,
            )}
            {...rest}
          >
            {@render children?.()}
            <DialogPrimitive.Close
              aria-label={closeLabel}
              class={cn(iconButtonVariants({ variant: "secondary", size: "sm" }), "absolute top-3 right-3 rounded-full")}
            >
              <CancelStrokeIcon aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>
        </div>
      {/if}
    {/snippet}
  </DialogPrimitive.Content>
</DialogPrimitive.Portal>
