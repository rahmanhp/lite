<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { ChartAxes, ChartFrame, ChartGrid, chartLabels, ChartLegend, ChartPlot } from "../chart-parts";
  import { axisFormatter, formatter, niceTicks, percent, seriesTone } from "../chart-utils";
  import type { ScatterChartProps } from "./scatter-chart";

  /** Scatter Chart: one dot per item on two measures, to see if they move together and which items stand out. */
  let {
    ref = $bindable(null),
    series,
    xLabel,
    yLabel,
    xFormat,
    height = 220,
    format,
    locale,
    labels,
    ...rest
  }: WithRef<ScatterChartProps> = $props();

  const words = $derived(chartLabels(labels));
  const writeX = $derived(formatter(xFormat, locale));
  const writeY = $derived(formatter(format, locale));
  const dots = $derived(series.flatMap((group, s) => group.points.map((point) => ({ ...point, s, name: point.label ?? group.name }))));
  const across = $derived(niceTicks(Math.min(...dots.map((dot) => dot.x)), Math.max(...dots.map((dot) => dot.x))));
  const ticks = $derived(niceTicks(Math.min(...dots.map((dot) => dot.y)), Math.max(...dots.map((dot) => dot.y))));
  const x = (value: number) => percent(value, across[0], across[across.length - 1]);
  const y = (value: number) => 100 - percent(value, ticks[0], ticks[ticks.length - 1]);
  const tickX = $derived(axisFormatter(xFormat, locale, across.at(-1)));
</script>

<ChartFrame
  bind:ref
  data-slot="scatter-chart"
  table={{ columns: [words.name, xLabel, yLabel], rows: dots.map((dot) => ({ label: dot.name, cells: [writeX(dot.x), writeY(dot.y)] })) }}
  {...rest}
>
  <div class="flex flex-col gap-1 text-caption text-fg-muted">
    <span aria-hidden="true">{yLabel}</span>
    <ChartAxes
      {ticks}
      tickFormat={axisFormatter(format, locale, ticks.at(-1))}
      {height}
      across={across.map((tick) => ({ at: x(tick), text: tickX(tick) }))}
    >
      <ChartPlot
        title={rest.title}
        hint={words.hint}
        track="xy"
        class="h-full"
        points={dots.map((dot) => ({
          x: x(dot.x),
          y: y(dot.y),
          label: dot.name,
          rows: [
            { value: writeX(dot.x), label: xLabel },
            { value: writeY(dot.y), label: yLabel },
          ],
        }))}
      >
        {#snippet children(active)}
          <ChartGrid {ticks} />
          {#each dots as dot, i}
            <span
              class={cn(
                "absolute size-2.5 -translate-1/2 rounded-full bg-current ring-2 ring-bg transition-transform",
                seriesTone(dot.s),
                active === i && "z-1 scale-150",
              )}
              style:left={`${x(dot.x)}%`}
              style:top={`${y(dot.y)}%`}
            ></span>
          {/each}
        {/snippet}
      </ChartPlot>
    </ChartAxes>
    <span aria-hidden="true" class="text-right">{xLabel}</span>
  </div>
  {#if series.length > 1}
    <ChartLegend items={series.map((group, s) => ({ label: group.name, tone: seriesTone(s) }))} />
  {/if}
</ChartFrame>
