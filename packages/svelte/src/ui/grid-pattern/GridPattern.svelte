<script lang="ts">
  import { cn } from "@/lib/cn";
  import { css } from "@/lib/css";
  import type { WithRef } from "@/lib/node";
  import { fadeMask } from "../fade-mask";
  import type { GridPatternProps } from "./grid-pattern";

  /** A grid of thin lines behind something. Its box needs `relative`; give the content on top `relative` too. */
  let {
    ref = $bindable(null),
    size = 40,
    dashed = false,
    squares = [],
    pulse = false,
    fade = "edges",
    class: className,
    style,
    ...rest
  }: WithRef<GridPatternProps, "svg"> = $props();

  const id = $props.id();
</script>

<svg
  bind:this={ref}
  aria-hidden="true"
  data-slot="grid-pattern"
  class={cn("pointer-events-none absolute inset-0 size-full stroke-line", className)}
  style:mask-image={fadeMask(fade)}
  {style}
  {...rest}
>
  <defs>
    <pattern {id} width={size} height={size} patternUnits="userSpaceOnUse" x={-0.5} y={-0.5}>
      <path d={`M.5 ${size}V.5H${size}`} fill="none" stroke-dasharray={dashed ? "4 4" : undefined}></path>
    </pattern>
  </defs>
  <rect width="100%" height="100%" stroke-width={0} fill={`url(#${id})`}></rect>
  {#each squares as [column, row], i (`${column}-${row}`)}
    <rect
      x={column * size + 0.5}
      y={row * size + 0.5}
      width={size - 1}
      height={size - 1}
      stroke-width={0}
      class={cn("fill-link/12", pulse && "animate-pulse")}
      style={pulse ? css({ animationDuration: "4s", animationDelay: `${-((i * 1.3) % 4)}s` }) : undefined}
    ></rect>
  {/each}
</svg>
