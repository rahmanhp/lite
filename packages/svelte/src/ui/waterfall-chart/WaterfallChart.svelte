<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { ChartAxes, ChartBand, ChartFrame, ChartGrid, chartLabels, ChartLegend, ChartPlot } from "../chart-parts";
  import { axisFormatter, formatter, niceTicks, percent, seriesTone, STATUS_TONES } from "../chart-utils";
  import { LABELS, type Step, type WaterfallChartProps } from "./waterfall-chart";

  /** Waterfall Chart: how a number got from its start to its end, one gain or loss at a time. */
  let { ref = $bindable(null), data, height = 200, format, locale, labels, ...rest }: WithRef<WaterfallChartProps> = $props();

  const words = $derived({ ...LABELS, ...chartLabels(labels), ...labels });
  const write = $derived(formatter(format, locale));
  const change = (value: number) => (value > 0 ? `+${write(value)}` : write(value));
  const steps = $derived(
    data.reduce<Step[]>((done, d) => {
      const before = done.at(-1)?.to ?? 0;
      const from = d.total ? 0 : before;
      const to = d.total ? (d.value ?? before) : before + (d.value ?? 0);
      const up = to >= from;
      const tone = d.total ? seriesTone(0) : up ? STATUS_TONES.success : STATUS_TONES.danger;
      return [...done, { label: d.label, total: !!d.total, from, to, up, tone }];
    }, []),
  );
  const all = $derived(steps.flatMap((step) => [step.from, step.to]));
  const ticks = $derived(niceTicks(Math.min(0, ...all), Math.max(0, ...all)));
  const [min, max] = $derived([ticks[0], ticks[ticks.length - 1]]);
  const at = (value: number) => percent(value, min, max);
  const text = (step: Step) => (step.total ? write(step.to) : change(step.to - step.from));
  const points = $derived(
    steps.map((step, i) => ({
      x: ((i + 0.5) / steps.length) * 100,
      y: 100 - at(Math.max(step.from, step.to)),
      label: step.label,
      rows: [{ value: text(step), tone: step.tone }, ...(step.total ? [] : [{ value: write(step.to), label: words.balance }])],
    })),
  );
</script>

<ChartFrame
  bind:ref
  data-slot="waterfall-chart"
  table={{
    columns: [words.name, words.value, words.balance],
    rows: steps.map((step) => ({ label: step.label, cells: [text(step), write(step.to)] })),
  }}
  {...rest}
>
  <ChartAxes
    {ticks}
    tickFormat={axisFormatter(format, locale, max)}
    {height}
    across={steps.map((step, i) => ({ at: points[i].x, text: step.label }))}
  >
    <ChartPlot title={rest.title} hint={words.hint} {points} track="x" class="h-full">
      {#snippet children(active)}
        <ChartBand index={active} count={steps.length} />
        <ChartGrid {ticks} />
        {#each steps as step, i}
          <div
            class="absolute inset-y-0 flex justify-center"
            style:left={`${(i / steps.length) * 100}%`}
            style:width={`${100 / steps.length}%`}
          >
            {#if i < steps.length - 1}
              <span class="absolute left-1/2 h-px w-full bg-fg-subtle" style:bottom={`${at(step.to)}%`}></span>
            {/if}
            <span
              data-slot="bar"
              class={cn("absolute w-3/5 max-w-6 bg-current", step.tone, step.up ? "rounded-t-sm" : "rounded-b-sm")}
              style:bottom={`${at(Math.min(step.from, step.to))}%`}
              style:height={`max(2px, ${Math.abs(at(step.to) - at(step.from))}%)`}
            ></span>
          </div>
        {/each}
      {/snippet}
    </ChartPlot>
  </ChartAxes>
  <ChartLegend
    items={[
      { label: words.total, tone: seriesTone(0) },
      { label: words.up, tone: STATUS_TONES.success },
      { label: words.down, tone: STATUS_TONES.danger },
    ]}
  />
</ChartFrame>
