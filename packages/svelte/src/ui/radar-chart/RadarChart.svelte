<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { ChartFrame, chartLabels, ChartLegend, ChartPlot } from "../chart-parts";
  import { formatter, niceTicks, polar, seriesTone } from "../chart-utils";
  import { R, type RadarChartProps, RINGS } from "./radar-chart";

  /** Radar Chart: a few things scored on the same measures, to compare the shape of each. */
  let { ref = $bindable(null), series, data, max, format, locale, labels, ...rest }: WithRef<RadarChartProps> = $props();

  const words = $derived(chartLabels(labels));
  const write = $derived(formatter(format, locale));
  const top = $derived(max ?? niceTicks(0, Math.max(...data.flatMap((d) => d.values))).at(-1)!);
  const at = (i: number, value: number) => polar(50, R * Math.min(1, Math.max(0, value / top)), i / data.length);
  const shape = (value: (i: number) => number) =>
    data
      .map((_, i) => at(i, value(i)))
      .map((p) => `${p.x},${p.y}`)
      .join(" ");
  const points = $derived(
    data.map((d, i) => ({
      ...at(i, Math.max(...d.values)),
      label: d.label,
      rows: series.map((name, s) => ({ label: series.length > 1 ? name : undefined, value: write(d.values[s] ?? 0), tone: seriesTone(s) })),
    })),
  );
</script>

<ChartFrame
  bind:ref
  data-slot="radar-chart"
  table={{
    columns: [words.name, ...series],
    rows: data.map((d) => ({ label: d.label, cells: series.map((_, s) => write(d.values[s] ?? 0)) })),
  }}
  {...rest}
>
  <ChartPlot title={rest.title} hint={words.hint} {points} track="xy" class="mx-auto -mb-3 aspect-square w-full max-w-60">
    {#snippet children(active)}
      <svg viewBox="0 0 100 100" class="size-full overflow-visible">
        {#each RINGS as ring (ring)}
          <polygon points={shape(() => top * ring)} class="fill-none stroke-line" vector-effect="non-scaling-stroke"></polygon>
        {/each}
        {#each data, i}
          <line
            x1={50}
            y1={50}
            x2={at(i, top).x}
            y2={at(i, top).y}
            class={active === i ? "stroke-fg-muted" : "stroke-line"}
            vector-effect="non-scaling-stroke"
          ></line>
        {/each}
        {#each series, s}
          <polygon
            points={shape((i) => data[i].values[s] ?? 0)}
            class={cn("fill-current stroke-current [fill-opacity:0.1]", seriesTone(s))}
            stroke-width={2}
            stroke-linejoin="round"
            vector-effect="non-scaling-stroke"
          ></polygon>
        {/each}
      </svg>
      {#each data as d, i}
        {@const corner = polar(50, R + 4, i / data.length)}
        {@const side = Math.round((corner.x - 50) * 10) / 10}
        <span
          class={cn("absolute text-caption whitespace-nowrap", active === i ? "text-fg" : "text-fg-muted")}
          style:left={`${corner.x}%`}
          style:top={`${corner.y}%`}
          style:translate={`${side > 5 ? "0" : side < -5 ? "-100%" : "-50%"} ${corner.y < 30 ? "-80%" : corner.y > 70 ? "-10%" : "-50%"}`}
        >
          {d.label}
        </span>
      {/each}
      {#if active !== null}
        {#each series, s}
          {@const dot = at(active, data[active].values[s] ?? 0)}
          <span
            class={cn("absolute size-2 -translate-1/2 rounded-full bg-current ring-2 ring-bg", seriesTone(s))}
            style:left={`${dot.x}%`}
            style:top={`${dot.y}%`}
          ></span>
        {/each}
      {/if}
    {/snippet}
  </ChartPlot>
  {#if series.length > 1}
    <ChartLegend class="justify-center" items={series.map((label, s) => ({ label, tone: seriesTone(s) }))} />
  {/if}
</ChartFrame>
