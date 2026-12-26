<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { StepperContext, type StepperProps } from "./stepper";

  /** Figma `Web / Stepper`: steps joined by 1px `line` connectors, Horizontal or Vertical. */
  let { ref = $bindable(null), class: className, orientation = "horizontal", children, ...rest }: WithRef<StepperProps, "ol"> = $props();

  let steps = 0;
  StepperContext.set(() => ({ orientation, next: () => steps++ }));
</script>

<ol
  bind:this={ref}
  data-slot="stepper"
  data-orientation={orientation}
  class={cn("flex", orientation === "horizontal" ? "flex-wrap items-center gap-3" : "flex-col gap-2", className)}
  {...rest}
>
  {@render children?.()}
</ol>
