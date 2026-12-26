<script lang="ts">
  import { Accordion as AccordionPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<AccordionPrimitive.ContentProps> = $props();
</script>

<AccordionPrimitive.Content bind:ref data-slot="accordion-content" class="text-small text-fg-muted" {...rest}>
  <div class={cn("pb-4", className)}>{@render children?.()}</div>
</AccordionPrimitive.Content>
