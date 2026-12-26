<script lang="ts">
  import { Dialog as SheetPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, child: own, children, ...rest }: WithRef<SheetPrimitive.DescriptionProps> = $props();
</script>

<SheetPrimitive.Description bind:ref class={cn("text-small text-fg-muted", className)} {...rest}>
  {#snippet child({ props })}
    {#if own}
      {@render own({ props })}
    {:else}
      <p {...props}>{@render children?.()}</p>
    {/if}
  {/snippet}
</SheetPrimitive.Description>
