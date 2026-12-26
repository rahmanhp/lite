<script lang="ts">
  import type { WithRef } from "@/lib/node";
  import { follow, InDialog, Morph, type MorphingDialogPartProps } from "./morphing-dialog";

  /** A part that is in both the card and the dialog, such as the picture: give it the same `name` in both. */
  let { ref = $bindable(null), name, children, ...rest }: WithRef<MorphingDialogPartProps, "div"> = $props();

  const card = Morph.get()();
  const dialog = InDialog.get()();
  $effect(() => {
    if (dialog || !ref) return;
    card.parts.set(name, ref);
    return () => card.parts.delete(name);
  });
</script>

{#if dialog}
  <div
    bind:this={ref}
    transition:follow|global={{ card: card.element, part: card.parts.get(name), dialog: dialog() }}
    data-slot="morphing-dialog-part"
    {...rest}
  >
    {@render children?.()}
  </div>
{:else}
  <div bind:this={ref} data-slot="morphing-dialog-part" {...rest}>{@render children?.()}</div>
{/if}
