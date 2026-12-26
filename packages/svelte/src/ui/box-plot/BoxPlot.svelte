<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { ChartAxes, ChartBand, ChartFrame, ChartGrid, chartLabels, ChartPlot } from "../chart-parts";
  import { axisFormatter, formatter, niceTicks, percent, seriesTone } from "../chart-utils";
  import { type BoxPlotProps, LABELS } from "./box-plot";

  /** Box Plot: how values are spread in each group. The box holds the middle half, the line in it is the median. */
  let { ref = $bindable(null), data, height = 220, format, locale, labels, ...rest }: WithRef<BoxPlotProps> = $props();

  const words = $derived({ ...LABELS, ...chartLabels(labels), ...labels });
  const write = $derived(formatter(format, locale));
  const all = $derived(data.flatMap((d) => [d.min, d.max, ...(d.outliers ?? [])]));
  const ticks = $derived(niceTicks(Math.min(...all), Math.max(...all)));
  const [low, high] = $derived([ticks[0], ticks[ticks.length - 1]]);
  const at = (value: number) => percent(value, low, high);
  const list = (values: number[] = []) => values.map((value) => write(value)).join(", ") || "–";
  const points = $derived(
    data.map((d, i) => ({
      x: ((i + 0.5) / data.length) * 100,
      y: 100 - at(d.max),
      label: d.label,
      rows: [
        { value: write(d.max), label: words.max },
        { value: write(d.q3), label: words.q3 },
        { value: write(d.median), label: words.median },
        { value: write(d.q1), label: words.q1 },
        { value: write(d.min), label: words.min },
        ...(d.outliers?.length ? [{ value: list(d.outliers), label: words.outliers }] : []),
      ],
    })),
  );
</script>

<ChartFrame
  bind:ref
  data-slot="box-plot"
  table={{
    columns: [words.name, words.min, words.q1, words.median, words.q3, words.max, words.outliers],
    rows: data.map((d) => ({
      label: d.label,
      cells: [...[d.min, d.q1, d.median, d.q3, d.max].map((value) => write(value)), list(d.outliers)],
    })),
  }}
  {...rest}
>
  <ChartAxes
    {ticks}
    tickFormat={axisFormatter(format, locale, high)}
    {height}
    across={data.map((d, i) => ({ at: points[i].x, text: d.label }))}
  >
    <ChartPlot title={rest.title} hint={words.hint} {points} track="x" class="h-full">
      {#snippet children(active)}
        <ChartBand index={active} count={data.length} />
        <ChartGrid {ticks} />
        {#each data as d, i}
          <div
            class={cn("absolute inset-y-0 flex justify-center", seriesTone(0))}
            style:left={`${(i / data.length) * 100}%`}
            style:width={`${100 / data.length}%`}
          >
            <span class="absolute w-px bg-current" style:bottom={`${at(d.min)}%`} style:height={`${at(d.max) - at(d.min)}%`}></span>
            {#each [d.min, d.max] as end, e}
              <span class="absolute h-px w-3 bg-current" style:bottom={`${at(end)}%`}></span>
            {/each}
            <span class="absolute w-3/5 max-w-8 rounded-sm bg-bg" style:bottom={`${at(d.q1)}%`} style:height={`${at(d.q3) - at(d.q1)}%`}>
              <span class="block size-full rounded-sm border border-current bg-primary/20"></span>
            </span>
            <span class="absolute h-0.5 w-3/5 max-w-8 translate-y-1/2 bg-current" style:bottom={`${at(d.median)}%`}></span>
            {#each d.outliers as value, o}
              <span class="absolute size-1.5 translate-y-1/2 rounded-full border border-current bg-bg" style:bottom={`${at(value)}%`}
              ></span>
            {/each}
          </div>
        {/each}
      {/snippet}
    </ChartPlot>
  </ChartAxes>
</ChartFrame>
