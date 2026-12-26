<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { ChartAxes, ChartFrame, ChartGrid, chartLabels, ChartLegend, ChartPlot } from "../chart-parts";
  import { axisFormatter, formatter, niceTicks, percent, seriesTone, sum } from "../chart-utils";
  import type { AreaChartProps } from "./area-chart";

  /** Area Chart: lines over a light fill for a trend over time, with one series or a few, side by side or stacked. */
  let {
    ref = $bindable(null),
    series,
    data,
    stacked = false,
    height = 180,
    format,
    locale,
    labels,
    ...rest
  }: WithRef<AreaChartProps> = $props();

  const words = $derived(chartLabels(labels));
  const write = $derived(formatter(format, locale));
  const total = $derived(stacked && series.length > 1);
  /** Bottom and top of every series at every place. */
  const layers = $derived(
    series.map((_, s) =>
      data.map((d) => {
        const base = stacked ? sum(d.values.slice(0, s)) : 0;
        return [base, base + (d.values[s] ?? 0)] as const;
      }),
    ),
  );
  const all = $derived(layers.flat(2));
  const ticks = $derived(niceTicks(Math.min(0, ...all), Math.max(0, ...all)));
  const [min, max] = $derived([ticks[0], ticks[ticks.length - 1]]);
  const x = (i: number) => (data.length > 1 ? (i / (data.length - 1)) * 100 : 50);
  const y = (value: number) => 100 - percent(value, min, max);
  const points = $derived(
    data.map((d, i) => ({
      x: x(i),
      y: Math.min(...layers.map((layer) => y(layer[i][1]))),
      label: d.label,
      rows: [
        ...series.map((name, s) => ({ label: series.length > 1 ? name : undefined, value: write(d.values[s] ?? 0), tone: seriesTone(s) })),
        ...(total ? [{ label: words.total, value: write(sum(d.values)) }] : []),
      ],
    })),
  );
</script>

<ChartFrame
  bind:ref
  data-slot="area-chart"
  table={{
    columns: [words.name, ...series, ...(total ? [words.total] : [])],
    rows: data.map((d) => ({
      label: d.label,
      cells: [...series.map((_, s) => write(d.values[s] ?? 0)), ...(total ? [write(sum(d.values))] : [])],
    })),
  }}
  {...rest}
>
  <ChartAxes
    thin
    {ticks}
    tickFormat={axisFormatter(format, locale, max)}
    {height}
    across={data.map((d, i) => ({ at: x(i), text: d.label }))}
  >
    <ChartPlot title={rest.title} hint={words.hint} {points} track="x" class="h-full">
      {#snippet children(active)}
        <ChartGrid {ticks} />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="absolute inset-0 size-full overflow-visible">
          {#each layers as layer, s}
            {@const top = layer.map(([, value], i) => `${x(i)},${y(value)}`)}
            {@const bottom = layer.map(([value], i) => `${x(i)},${y(value)}`).reverse()}
            <g class={seriesTone(s)}>
              <!-- Fills on top of each other turn muddy, so only the first series has one when they are side by side. -->
              {#if stacked || s === 0}
                <polygon points={[...top, ...bottom].join(" ")} class={cn("fill-current", stacked ? "opacity-25" : "opacity-10")}></polygon>
              {/if}
              <polyline
                points={top.join(" ")}
                class="fill-none stroke-current"
                stroke-width={2}
                stroke-linecap="round"
                stroke-linejoin="round"
                vector-effect="non-scaling-stroke"
              ></polyline>
            </g>
          {/each}
        </svg>
        {#if active !== null}
          <div class="absolute inset-y-0 w-px -translate-x-1/2 bg-line-strong" style:left={`${x(active)}%`}></div>
          {#each layers as layer, s}
            <span
              class={cn("absolute size-2 -translate-1/2 rounded-full bg-current ring-2 ring-bg", seriesTone(s))}
              style:left={`${x(active)}%`}
              style:top={`${y(layer[active][1])}%`}
            ></span>
          {/each}
        {/if}
      {/snippet}
    </ChartPlot>
  </ChartAxes>
  {#if series.length > 1}
    <ChartLegend items={series.map((label, s) => ({ label, tone: seriesTone(s) }))} />
  {/if}
</ChartFrame>
