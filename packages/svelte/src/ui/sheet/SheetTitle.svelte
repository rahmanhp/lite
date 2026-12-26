<script lang="ts">
  import { Dialog as SheetPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, level = 2, child: own, children, ...rest }: WithRef<SheetPrimitive.TitleProps> = $props();
</script>

<SheetPrimitive.Title bind:ref data-slot="sheet-title" class={cn("text-h4", className)} {level} {...rest}>
  {#snippet child({ props })}
    {#if own}
      {@render own({ props })}
    {:else}
      <svelte:element this={`h${level}`} {...props} role={undefined} aria-level={undefined}>{@render children?.()}</svelte:element>
    {/if}
  {/snippet}
</SheetPrimitive.Title>
