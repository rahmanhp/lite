<script lang="ts">
  import { Dialog as DialogPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, level = 2, child: own, children, ...rest }: WithRef<DialogPrimitive.TitleProps> = $props();
</script>

<DialogPrimitive.Title bind:ref data-slot="dialog-title" class={cn("text-h4", className)} {level} {...rest}>
  {#snippet child({ props })}
    {#if own}
      {@render own({ props })}
    {:else}
      <svelte:element this={`h${level}`} {...props} role={undefined} aria-level={undefined}>{@render children?.()}</svelte:element>
    {/if}
  {/snippet}
</DialogPrimitive.Title>
