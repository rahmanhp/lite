<script lang="ts">
  import { Collapsible as CollapsiblePrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";

  /** Figma `Web / Collapsible`: a text trigger with a chevron, content below with an 8px gap. */
  let { class: className, ...rest }: CollapsiblePrimitive.RootProps = $props();
</script>

<CollapsiblePrimitive.Root data-slot="collapsible" class={cn("flex flex-col gap-2", className)} {...rest} />
