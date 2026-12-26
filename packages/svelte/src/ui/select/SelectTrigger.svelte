<script lang="ts">
  import { ChevronDownStrokeIcon } from "@liteds/icons-svelte";
  import { Select as SelectPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { type SelectTriggerProps, selectTriggerVariants } from "./select";

  let { ref = $bindable(null), class: className, size, children, ...rest }: WithRef<SelectTriggerProps> = $props();
</script>

<SelectPrimitive.Trigger bind:ref data-slot="select-trigger" class={cn(selectTriggerVariants({ size }), className)} {...rest}>
  {@render children?.()}
  <ChevronDownStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-fg-muted" />
</SelectPrimitive.Trigger>
