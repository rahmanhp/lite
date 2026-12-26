<script lang="ts">
  import { Dialog as DialogPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, child: own, children, ...rest }: WithRef<DialogPrimitive.DescriptionProps> = $props();
</script>

<DialogPrimitive.Description bind:ref data-slot="dialog-description" class={cn("text-small text-fg-muted", className)} {...rest}>
  {#snippet child({ props })}
    {#if own}
      {@render own({ props })}
    {:else}
      <p {...props}>{@render children?.()}</p>
    {/if}
  {/snippet}
</DialogPrimitive.Description>
