<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import type { BorderBeamProps } from "./border-beam";

  /** Light that runs around the border of the box it is in. The box needs `relative` and its own rounded corners. */
  let {
    ref = $bindable(null),
    duration = 6,
    width = 1.5,
    length = 0.25,
    offset = 0,
    reverse = false,
    class: className,
    style,
    ...rest
  }: WithRef<BorderBeamProps, "span"> = $props();

  const start = $derived(Math.round((1 - length) * 100));
</script>

<span
  bind:this={ref}
  aria-hidden="true"
  data-slot="border-beam"
  class={cn("pointer-events-none absolute -inset-px animate-border-beam rounded-[inherit] text-link", className)}
  style:--effect-duration={`${duration}s`}
  style:animation-delay={`${-offset}s`}
  style:animation-direction={reverse ? "reverse" : undefined}
  style:padding={`${width}px`}
  style:background-image={`conic-gradient(from var(--liteds-angle), transparent ${start}%, currentColor ${reverse ? start + 2 : 98}%, transparent)`}
  style:mask="linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)"
  {style}
  {...rest}
></span>
