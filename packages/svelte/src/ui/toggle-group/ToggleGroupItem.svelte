<script lang="ts">
  import { ToggleGroup as ToggleGroupPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { SizeContext, toggleGroupItemVariants } from "./toggle-group";

  let { ref = $bindable(null), class: className, ...rest }: WithRef<ToggleGroupPrimitive.ItemProps> = $props();

  const sizeOf = SizeContext.get();
  const size = $derived(sizeOf());
</script>

<ToggleGroupPrimitive.Item bind:ref data-slot="toggle-group-item" class={cn(toggleGroupItemVariants({ size }), className)} {...rest} />
