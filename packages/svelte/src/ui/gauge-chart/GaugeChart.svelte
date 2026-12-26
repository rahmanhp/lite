<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { formatter, percent, round, seriesTone, STATUS_TONES } from "../chart-utils";
  import { arc, type GaugeChartProps, HALF, R } from "./gauge-chart";

  /** Gauge Chart: one value between its lowest and highest, with zones that say if it is good. */
  let {
    ref = $bindable(null),
    value,
    min = 0,
    max = 100,
    zones = [],
    title,
    description,
    format,
    locale,
    class: className,
    ...rest
  }: WithRef<GaugeChartProps, "figure"> = $props();

  const write = $derived(formatter(format, locale));
  const place = (n: number) => Math.min(100, Math.max(0, percent(n, min, max)));
  const zone = $derived(zones.find((z) => value <= z.to) ?? zones.at(-1));
  const length = $derived((place(value) / 100) * HALF);
</script>

<figure
  bind:this={ref}
  data-slot="gauge-chart"
  class={cn("flex w-full max-w-100 min-w-0 flex-col gap-4 rounded-lg border border-line bg-bg p-5 text-left", className)}
  {...rest}
>
  <figcaption class="flex flex-col gap-0.5">
    <span class="text-small font-semibold text-fg">{title}</span>
    {#if description}
      <span class="text-caption text-fg-muted"><Render node={description} /></span>
    {/if}
  </figcaption>
  <div
    role="meter"
    aria-label={title}
    aria-valuenow={value}
    aria-valuemin={min}
    aria-valuemax={max}
    aria-valuetext={[write(value), zone?.label].filter(Boolean).join(", ")}
    class="mx-auto flex w-full max-w-55 flex-col gap-1"
  >
    <div aria-hidden="true" class="relative">
      <svg viewBox="0 0 100 54" class={cn("w-full", zone ? STATUS_TONES[zone.tone] : seriesTone(0))}>
        <path d={arc} class="fill-none stroke-muted" stroke-width={8} stroke-linecap="round"></path>
        {#if length > 0}
          <path d={arc} class="fill-none stroke-current" stroke-width={8} stroke-linecap="round" stroke-dasharray={`${length} ${HALF * 2}`}
          ></path>
        {/if}
        {#each zones.slice(0, -1) as z (z.to)}
          {@const turn = (place(z.to) / 100) * Math.PI}
          {@const at = (radius: number) => [round(50 - radius * Math.cos(turn)), round(50 - radius * Math.sin(turn))]}
          {@const [x1, y1] = at(R - 4)}
          {@const [x2, y2] = at(R + 4)}
          <line {x1} {y1} {x2} {y2} class="stroke-bg" stroke-width={1.25}></line>
        {/each}
      </svg><span class="absolute inset-x-0 bottom-0 flex flex-col items-center">
        <span class="text-h2 text-fg">{write(value)}</span>
      </span>
    </div>
    <div aria-hidden="true" class="flex items-center justify-between text-caption text-fg-muted tabular-nums">
      <span>{write(min)}</span>
      {#if zone}
        <span class="flex items-center gap-1.5 font-medium text-fg">
          <span class={cn("size-2 rounded-full bg-current", STATUS_TONES[zone.tone])}></span>
          {zone.label}
        </span>
      {/if}
      <span>{write(max)}</span>
    </div>
  </div>
</figure>
