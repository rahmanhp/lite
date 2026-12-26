<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { ChartAxes, ChartBand, ChartFrame, ChartGrid, chartLabels, ChartLegend, ChartPlot } from "../chart-parts";
  import { axisFormatter, formatter, niceTicks, percent, STATUS_TONES } from "../chart-utils";
  import { type CandlestickChartProps, LABELS } from "./candlestick-chart";

  /** Candlestick Chart: the open, high, low and close of a price per day. Days up are hollow, days down are filled. */
  let { ref = $bindable(null), data, height = 220, format, locale, labels, ...rest }: WithRef<CandlestickChartProps> = $props();

  const words = $derived({ ...LABELS, ...chartLabels(labels), ...labels });
  const write = $derived(formatter(format, locale));
  const ticks = $derived(niceTicks(Math.min(...data.map((d) => d.low)), Math.max(...data.map((d) => d.high))));
  const [min, max] = $derived([ticks[0], ticks[ticks.length - 1]]);
  const at = (value: number) => percent(value, min, max);
  const points = $derived(
    data.map((d, i) => ({
      x: ((i + 0.5) / data.length) * 100,
      y: 100 - at(d.high),
      label: d.label,
      rows: [
        { value: write(d.open), label: words.open },
        { value: write(d.high), label: words.high },
        { value: write(d.low), label: words.low },
        { value: write(d.close), label: words.close },
      ],
    })),
  );
</script>

<ChartFrame
  bind:ref
  data-slot="candlestick-chart"
  table={{
    columns: [words.name, words.open, words.high, words.low, words.close],
    rows: data.map((d) => ({ label: d.label, cells: [d.open, d.high, d.low, d.close].map((value) => write(value)) })),
  }}
  {...rest}
>
  <ChartAxes
    thin
    {ticks}
    tickFormat={axisFormatter(format, locale, max)}
    {height}
    across={data.map((d, i) => ({ at: points[i].x, text: d.label }))}
  >
    <ChartPlot title={rest.title} hint={words.hint} {points} track="x" class="h-full">
      {#snippet children(active)}
        <ChartBand index={active} count={data.length} />
        <ChartGrid {ticks} />
        {#each data as d, i}
          {@const up = d.close >= d.open}
          <div
            class={cn("absolute inset-y-0 flex justify-center", up ? STATUS_TONES.success : STATUS_TONES.danger)}
            style:left={`${(i / data.length) * 100}%`}
            style:width={`${100 / data.length}%`}
          >
            <span class="absolute w-px bg-current" style:bottom={`${at(d.low)}%`} style:height={`${at(d.high) - at(d.low)}%`}></span>
            <span
              class={cn("absolute w-3/5 max-w-3 border border-current", up ? "bg-bg" : "bg-current")}
              style:bottom={`${at(Math.min(d.open, d.close))}%`}
              style:height={`max(2px, ${Math.abs(at(d.close) - at(d.open))}%)`}
            ></span>
          </div>
        {/each}
      {/snippet}
    </ChartPlot>
  </ChartAxes>
  <ChartLegend
    items={[
      { label: words.up, tone: cn(STATUS_TONES.success, "border border-current bg-transparent") },
      { label: words.down, tone: STATUS_TONES.danger },
    ]}
  />
</ChartFrame>
