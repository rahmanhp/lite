<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { percent, seriesTone, STATUS_TONES } from "../chart-utils";
  import type { SparklineProps } from "./sparkline";

  /** Sparkline: a word-sized trend without axes, for a table row, a stat card or a sentence. */
  let {
    ref = $bindable(null),
    data,
    type = "line",
    tone = "primary",
    class: className,
    "aria-label": label,
    ...rest
  }: WithRef<SparklineProps, "span"> = $props();

  const low = $derived(type === "line" ? Math.min(...data) : Math.min(0, ...data));
  const high = $derived(Math.max(...data));
  const y = (value: number) => (high === low ? 50 : 100 - percent(value, low, high));
  const x = (i: number) => (data.length > 1 ? (i / (data.length - 1)) * 100 : 50);
  const line = $derived(data.map((value, i) => `${x(i)},${y(value)}`).join(" "));
  const color = $derived(tone === "primary" ? seriesTone(0) : tone === "muted" ? "text-fg-subtle" : STATUS_TONES[tone]);
</script>

<span
  bind:this={ref}
  data-slot="sparkline"
  role={label ? "img" : undefined}
  aria-label={label}
  aria-hidden={label ? undefined : true}
  class={cn("relative inline-block h-6 w-20 align-middle", color, className)}
  {...rest}
>
  {#if type === "bar"}
    <span class="absolute inset-0 flex items-end gap-0.5">
      {#each data as value, i}
        <span
          class={cn("min-w-0 flex-1 rounded-t-sm bg-current", i < data.length - 1 && "opacity-40")}
          style:height={`${Math.max(4, percent(value, low, high))}%`}
        ></span>
      {/each}
    </span>
  {:else}
    <span class="absolute inset-1">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="absolute inset-0 size-full overflow-visible">
        {#if type === "area"}
          <polygon points={`${line} 100,100 0,100`} class="fill-current opacity-10"></polygon>
        {/if}
        <polyline
          points={line}
          class="fill-none stroke-current"
          stroke-width={1.5}
          stroke-linecap="round"
          stroke-linejoin="round"
          vector-effect="non-scaling-stroke"
        ></polyline>
      </svg>{#if data.length > 0}
        <span
          class="absolute size-1.5 -translate-1/2 rounded-full bg-current"
          style:left={`${x(data.length - 1)}%`}
          style:top={`${y(data[data.length - 1])}%`}
        ></span>
      {/if}
    </span>
  {/if}
</span>
