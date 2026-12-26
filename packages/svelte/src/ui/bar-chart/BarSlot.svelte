<script lang="ts">
  import { cn } from "@/lib/cn";
  import { percent, seriesTone } from "../chart-utils";

  /** One column of bars, at most 24px wide. Only the end away from zero is round, and parts of a stack keep a 2px gap. */
  let { bars, first = 0, min, max }: { bars: (readonly [number, number])[]; first?: number; min: number; max: number } = $props();

  const top = $derived(Math.max(...bars.map((bar) => bar[1])));
  const bottom = $derived(Math.min(...bars.map((bar) => bar[1])));
</script>

<div class="relative h-full max-w-6 min-w-0 flex-1">
  {#each bars as [from, to], i}
    {#if !(from === to)}
      {@const size = Math.abs(percent(to, min, max) - percent(from, min, max))}
      <span
        data-slot="bar"
        class={cn(
          "absolute inset-x-0 bg-current",
          seriesTone(first + i),
          to > 0 && to === top && "rounded-t-sm",
          to < 0 && to === bottom && "rounded-b-sm",
        )}
        style:bottom={`${percent(Math.min(from, to), min, max)}%`}
        style:height={from === 0 ? `${size}%` : `calc(${size}% - 2px)`}
        style:margin-bottom={from > 0 ? `${2}px` : undefined}
      ></span>
    {/if}
  {/each}
</div>
