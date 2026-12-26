<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { type GradientTextProps, gradientTextVariants } from "./gradient-text";

  /** Text in a gradient of two Lite colors, for one word or line in a large heading. */
  let {
    ref = $bindable(null),
    as: Tag = "span",
    tone,
    animate,
    duration = 8,
    class: className,
    style,
    children,
    ...rest
  }: WithRef<GradientTextProps> = $props();
</script>

<svelte:element
  this={Tag}
  bind:this={ref}
  data-slot="gradient-text"
  class={cn(gradientTextVariants({ tone, animate }), className)}
  style:--effect-duration={`${duration}s`}
  {style}
  {...rest}
>
  {@render children?.()}
</svelte:element>
