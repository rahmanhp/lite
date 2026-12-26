<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { fadeMask } from "../fade-mask";
  import { type DotPatternProps, dots } from "./dot-pattern";

  /** A field of dots behind something. Its box needs `relative`; give the content on top `relative` too. */
  let {
    ref = $bindable(null),
    gap = 16,
    size = 2,
    fade = "edges",
    shine = false,
    class: className,
    style,
    ...rest
  }: WithRef<DotPatternProps, "div"> = $props();

  const place = $derived(`background-size: ${gap}px ${gap}px; background-position: center`);
</script>

<div
  bind:this={ref}
  aria-hidden="true"
  data-slot="dot-pattern"
  class={cn("pointer-events-none absolute inset-0 text-line-strong", className)}
  style:mask-image={fadeMask(fade)}
  {style}
  {...rest}
>
  <div class="absolute inset-0" style={place} style:background-image={dots("currentColor", size)}></div>
  {#if shine}
    <div
      class="absolute inset-0 animate-dots motion-reduce:hidden"
      style={place}
      style:background-image={dots("var(--color-link)", size)}
      style:mask-image="linear-gradient(100deg, transparent 35%, #000 50%, transparent 65%)"
      style:mask-size="200% 100%"
      style:animation-duration="5s"
    ></div>
  {/if}
</div>
