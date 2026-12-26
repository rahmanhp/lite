<script lang="ts">
  import { Separator as SeparatorPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";

  /** Figma `Web / Separator`: a 1px `line`, Horizontal or Vertical. Decorative by default. */
  let { class: className, orientation = "horizontal", decorative = true, ...rest }: SeparatorPrimitive.RootProps = $props();
</script>

<SeparatorPrimitive.Root
  data-slot="separator"
  {orientation}
  {decorative}
  class={cn(
    "shrink-0 bg-line data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch",
    className,
  )}
  {...rest}
/>
