<script lang="ts">
  import { cn } from "@/lib/cn";
  import { percent } from "../chart-utils";

  /** Hairlines at the ticks; the one at zero is stronger. */
  let { ticks }: { ticks: number[] } = $props();

  const min = $derived(ticks[0]);
  const max = $derived(ticks[ticks.length - 1]);
</script>

{#each ticks as tick (tick)}
  <div class={cn("absolute inset-x-0 h-px", tick === 0 ? "bg-line-strong" : "bg-line")} style:bottom={`${percent(tick, min, max)}%`}></div>
{/each}
