<script lang="ts">
  import { AlertDialog as AlertDialogPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, child: own, children, ...rest }: WithRef<AlertDialogPrimitive.DescriptionProps> = $props();
</script>

<AlertDialogPrimitive.Description bind:ref class={cn("text-small text-fg-muted", className)} {...rest}>
  {#snippet child({ props })}
    {#if own}
      {@render own({ props })}
    {:else}
      <p {...props}>{@render children?.()}</p>
    {/if}
  {/snippet}
</AlertDialogPrimitive.Description>
