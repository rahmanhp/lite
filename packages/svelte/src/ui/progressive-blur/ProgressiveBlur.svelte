<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { LAYERS, type ProgressiveBlurProps, SIDES } from "./progressive-blur";

  /** A blur that grows towards one edge, over a picture or a list that scrolls on. Its box needs `relative`. */
  let {
    ref = $bindable(null),
    side = "bottom",
    size = "6rem",
    strength = 16,
    class: className,
    style,
    ...rest
  }: WithRef<ProgressiveBlurProps, "div"> = $props();

  const across = $derived(side === "left" || side === "right");
</script>

<div
  bind:this={ref}
  aria-hidden="true"
  data-slot="progressive-blur"
  class={cn("pointer-events-none absolute", SIDES[side], className)}
  style={`${across ? "width" : "height"}: ${size}; ${style ?? ""}`}
  {...rest}
>
  {#each { length: LAYERS }, i}
    {@const blur = `blur(${strength / 2 ** (LAYERS - 1 - i)}px)`}
    {@const [from, to] = [(i * 100) / (LAYERS + 1), ((i + 2) * 100) / (LAYERS + 1)]}
    {@const mask = `linear-gradient(to ${side}, transparent ${from}%, #000 ${to}%)`}
    <span class="absolute inset-0" style:backdrop-filter={blur} style:-webkit-backdrop-filter={blur} style:mask-image={mask}></span>
  {/each}
</div>
