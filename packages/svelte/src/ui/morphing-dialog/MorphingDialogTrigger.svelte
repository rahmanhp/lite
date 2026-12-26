<script lang="ts">
  import { Dialog as DialogPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { Morph, type MorphingDialogTriggerProps } from "./morphing-dialog";

  /** The card on the page. The whole card is a button. */
  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<MorphingDialogTriggerProps, "button"> = $props();

  const card = Morph.get()();
  $effect(() => {
    card.element = ref;
  });
</script>

<DialogPrimitive.Trigger
  bind:ref={() => ref, (next) => (ref = next as HTMLButtonElement | null)}
  type="button"
  data-slot="morphing-dialog-trigger"
  style="border-radius: 12px"
  class={cn(
    "cursor-pointer overflow-hidden border border-line bg-bg text-left text-fg shadow-sm transition-shadow hover:shadow-md",
    // The dialog stands in for the card.
    card.open && "opacity-0",
    className,
  )}
  {...rest as object}
>
  {@render children?.()}
</DialogPrimitive.Trigger>
