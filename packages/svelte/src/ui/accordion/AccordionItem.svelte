<script lang="ts">
  import { Accordion as AccordionPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, ...rest }: WithRef<AccordionPrimitive.ItemProps> = $props();
</script>

<AccordionPrimitive.Item bind:ref data-slot="accordion-item" class={cn("border-b border-line", className)} {...rest} />
