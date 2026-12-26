<script lang="ts">
  import { ChevronDownStrokeIcon } from "@liteds/icons-svelte";
  import { Collapsible as CollapsiblePrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<CollapsiblePrimitive.TriggerProps> = $props();
</script>

<CollapsiblePrimitive.Trigger
  bind:ref
  data-slot="collapsible-trigger"
  class={cn("group inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-sm text-small font-semibold text-fg", className)}
  {...rest}
>
  {@render children?.()}
  <ChevronDownStrokeIcon
    aria-hidden="true"
    class="size-3.5 shrink-0 text-fg-muted transition-transform group-data-[state=open]:rotate-180"
  />
</CollapsiblePrimitive.Trigger>
