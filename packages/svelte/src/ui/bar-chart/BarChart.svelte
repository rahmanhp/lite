<script lang="ts">
  import type { WithRef } from "@/lib/node";
  import { ChartAxes, ChartBand, ChartFrame, ChartGrid, chartLabels, ChartLegend, ChartPlot } from "../chart-parts";
  import { axisFormatter, formatter, niceTicks, percent, seriesTone, sum } from "../chart-utils";
  import type { BarChartProps } from "./bar-chart";
  import BarSlot from "./BarSlot.svelte";

  /** Bar Chart: grouped bars to compare series with each other, stacked bars to compare totals and their parts. */
  let {
    ref = $bindable(null),
    series,
    data,
    layout = "grouped",
    height = 180,
    format,
    locale,
    labels,
    ...rest
  }: WithRef<BarChartProps> = $props();

  const words = $derived(chartLabels(labels));
  const write = $derived(formatter(format, locale));
  const stacked = $derived(layout === "stacked");
  const total = $derived(stacked && series.length > 1);
  /** From and to of every bar; in a stack, values below zero grow down from zero on their own. */
  const bars = $derived(
    data.map((d) => {
      let [up, down] = [0, 0];
      return series.map((_, s) => {
        const value = d.values[s] ?? 0;
        if (!stacked) return [0, value] as const;
        const from = value < 0 ? down : up;
        if (value < 0) down += value;
        else up += value;
        return [from, from + value] as const;
      });
    }),
  );
  const all = $derived(bars.flat(2));
  const ticks = $derived(niceTicks(Math.min(0, ...all), Math.max(0, ...all)));
  const [min, max] = $derived([ticks[0], ticks[ticks.length - 1]]);
  const points = $derived(
    data.map((d, i) => ({
      x: ((i + 0.5) / data.length) * 100,
      y: 100 - percent(Math.max(0, ...bars[i].flat()), min, max),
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
  data-slot="bar-chart"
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
    {ticks}
    tickFormat={axisFormatter(format, locale, max)}
    {height}
    across={data.map((d, i) => ({ at: points[i].x, text: d.label }))}
  >
    <ChartPlot title={rest.title} hint={words.hint} {points} track="x" class="h-full">
      {#snippet children(active)}
        <ChartBand index={active} count={data.length} />
        <ChartGrid {ticks} />
        <div class="absolute inset-0 flex">
          {#each bars as group, i}
            <div class="flex min-w-0 flex-1 justify-center">
              <div class="flex w-3/4 justify-center gap-0.5">
                {#if stacked}
                  <BarSlot bars={group} {min} {max} />
                {:else}
                  {#each group as bar, s}
                    <BarSlot bars={[bar]} first={s} {min} {max} />
                  {/each}
                {/if}
              </div>
            </div>
          {/each}
        </div>
      {/snippet}
    </ChartPlot>
  </ChartAxes>
  {#if series.length > 1}
    <ChartLegend items={series.map((label, s) => ({ label, tone: seriesTone(s) }))} />
  {/if}
</ChartFrame>
