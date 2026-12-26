<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import type { TextShimmerProps } from "./text-shimmer";

  /** Text with a band of light that passes over it, for something that is being worked on. */
  let {
    ref = $bindable(null),
    as: Tag = "span",
    duration = 2.4,
    class: className,
    style,
    children,
    ...rest
  }: WithRef<TextShimmerProps> = $props();
</script>

<svelte:element
  this={Tag}
  bind:this={ref}
  data-slot="text-shimmer"
  class={cn("-mb-[0.15em] animate-shimmer bg-shimmer pb-[0.15em]", className)}
  style:animation-duration={`${duration}s`}
  {style}
  {...rest}
>
  {@render children?.()}
</svelte:element>
