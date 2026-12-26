<script lang="ts">
  import { Dialog as DialogPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import { follow, InDialog, Morph } from "./morphing-dialog";

  /** The title in the dialog. It names the dialog, and grows out of the MorphingDialogPart called "title" in the card. */
  let { ref = $bindable(null), class: className, children, ...rest }: DialogPrimitive.TitleProps = $props();

  const card = Morph.get()();
  const dialog = InDialog.get()();
</script>

<div transition:follow|global={{ card: card.element, part: card.parts.get("title"), dialog: dialog?.() ?? null }} class="w-fit">
  <DialogPrimitive.Title bind:ref data-slot="morphing-dialog-title" class={cn("text-h4", className)} {...rest}>
    {#snippet child({ props })}
      <h2 {...props} role={undefined} aria-level={undefined}>{@render children?.()}</h2>
    {/snippet}
  </DialogPrimitive.Title>
</div>
