<script lang="ts" generics="T">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import type { OrbitRingProps } from "./orbiting-circles";

  /** One orbit. Its `items` stand at the same distance from each other, stay upright and go round. */
  let {
    ref = $bindable(null),
    radius = 40,
    duration = 24,
    reverse = false,
    line = true,
    class: className,
    style,
    items,
    children,
    ...rest
  }: WithRef<OrbitRingProps<T>, "ul"> = $props();
</script>

<ul
  bind:this={ref}
  data-slot="orbit-ring"
  class={cn("absolute inset-0 flex list-none items-center justify-center", className)}
  style:--effect-duration={`${duration}s`}
  style:--orbit-radius={`${radius}cqw`}
  {style}
  {...rest}
>
  {#if line}
    <li
      aria-hidden="true"
      class="absolute rounded-full border border-line"
      style:width={`${radius * 2}cqw`}
      style:height={`${radius * 2}cqw`}
    ></li>
  {/if}
  {#each items as item, i}
    {@const from = `${Math.round((360 / items.length) * i)}deg`}
    <!-- The same place as the start of the animation, for reduced motion. -->
    <li
      class={cn("absolute animate-orbit", reverse && "[animation-direction:reverse]")}
      style:--orbit-from={from}
      style:transform={`rotate(${from}) translateX(var(--orbit-radius)) rotate(-${from})`}
    >
      {@render children(item, i)}
    </li>
  {/each}
</ul>
