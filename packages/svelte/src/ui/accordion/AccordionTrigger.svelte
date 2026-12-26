<script lang="ts">
  import { ChevronDownStrokeIcon } from "@liteds/icons-svelte";
  import { Accordion as AccordionPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<AccordionPrimitive.TriggerProps> = $props();
</script>

<h3 class="flex">
  <AccordionPrimitive.Trigger
    bind:ref
    data-slot="accordion-trigger"
    class={cn(
      "group flex min-h-13 flex-1 cursor-pointer items-center justify-between gap-2 py-3 text-left text-body font-medium text-fg",
      className,
    )}
    {...rest}
  >
    {@render children?.()}
    <ChevronDownStrokeIcon
      aria-hidden="true"
      class="size-4 shrink-0 text-fg-muted transition-transform group-data-[state=open]:rotate-180"
    />
  </AccordionPrimitive.Trigger>
</h3>
