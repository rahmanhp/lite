<script lang="ts">
  import { Dialog as DialogPrimitive } from "bits-ui";
  import { Morph, type MorphingDialogProps } from "./morphing-dialog";

  /**
   * A card that grows into a dialog and shrinks back into its place. Put a MorphingDialogTrigger and a
   * MorphingDialogContent in it; the parts with the same `name` in both move from one to the other.
   */
  let { open = $bindable(false), onOpenChange, children }: MorphingDialogProps = $props();

  let element = $state.raw<HTMLElement | null>(null);
  const parts = new Map<string, HTMLElement>();
  const card = {
    parts,
    get element() {
      return element;
    },
    set element(next) {
      element = next;
    },
    get open() {
      return open;
    },
  };
  Morph.set(() => card);
</script>

<DialogPrimitive.Root bind:open {onOpenChange}>
  {@render children()}
</DialogPrimitive.Root>
