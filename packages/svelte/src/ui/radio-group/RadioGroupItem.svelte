<script lang="ts">
  import { RadioGroup as RadioGroupPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { type RadioGroupItemProps, radioVariants } from "./radio-group";

  let { ref = $bindable(null), class: className, size, ...rest }: WithRef<RadioGroupItemProps> = $props();
</script>

<RadioGroupPrimitive.Item bind:ref data-slot="radio-group-item" class={cn(radioVariants({ size }), className)} {...rest}>
  {#snippet children({ checked })}
    {#if checked}<span class="rounded-full bg-primary-fg"></span>{/if}
  {/snippet}
</RadioGroupPrimitive.Item>
