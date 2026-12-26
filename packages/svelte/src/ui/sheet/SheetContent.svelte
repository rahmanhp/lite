<script lang="ts">
  import { CancelStrokeIcon } from "@liteds/icons-svelte";
  import { Dialog as SheetPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { DialogOverlay } from "../dialog";
  import { iconButtonVariants } from "../icon-button";
  import { type SheetContentProps, sheetVariants } from "./sheet";

  let { ref = $bindable(null), class: className, side, closeLabel, children, ...rest }: WithRef<SheetContentProps> = $props();
</script>

<SheetPrimitive.Portal>
  <DialogOverlay />
  <SheetPrimitive.Content bind:ref data-slot="sheet-content" class={cn(sheetVariants({ side }), className)} {...rest}>
    {#if side === "bottom"}
      <div aria-hidden="true" class="mx-auto h-1 w-10 shrink-0 rounded-full bg-line-strong"></div>
    {/if}
    {@render children?.()}
    {#if closeLabel}
      <SheetPrimitive.Close
        aria-label={closeLabel}
        class={cn(iconButtonVariants({ variant: "ghost", size: "sm" }), "absolute right-6", side === "bottom" ? "top-7" : "top-6")}
      >
        <CancelStrokeIcon aria-hidden="true" />
      </SheetPrimitive.Close>
    {/if}
  </SheetPrimitive.Content>
</SheetPrimitive.Portal>
