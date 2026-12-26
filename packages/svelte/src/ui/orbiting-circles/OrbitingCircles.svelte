<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import type { OrbitingCirclesProps } from "./orbiting-circles";

  /** The square stage of the orbits. Put one or more OrbitRing in it. */
  let { ref = $bindable(null), center, class: className, children, ...rest }: WithRef<OrbitingCirclesProps, "div"> = $props();
</script>

<div
  bind:this={ref}
  data-slot="orbiting-circles"
  class={cn("@container relative flex aspect-square w-full max-w-96 items-center justify-center", className)}
  {...rest}
>
  {@render children?.()}
  {#if center}
    <div class="relative"><Render node={center} /></div>
  {/if}
</div>
