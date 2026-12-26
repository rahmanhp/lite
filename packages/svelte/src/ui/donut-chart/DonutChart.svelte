<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { ChartFrame, chartLabels, ChartLegend, ChartPlot } from "../chart-parts";
  import { dim, formatter, polar, seriesTone, sum } from "../chart-utils";
  import { C, type DonutChartProps, GAP, R } from "./donut-chart";

  /** Donut Chart: the parts of one whole, with the total in the middle and every part named beside it. */
  let { ref = $bindable(null), data, centerLabel, format, locale, labels, ...rest }: WithRef<DonutChartProps> = $props();

  const words = $derived(chartLabels(labels));
  const write = $derived(formatter(format, locale));
  const share = $derived(formatter({ style: "percent" }, locale));
  const total = $derived(sum(data.map((d) => d.value)));
  const parts = $derived(
    data.map((d, i) => ({
      ...d,
      share: total ? d.value / total : 0,
      start: total ? sum(data.slice(0, i).map((p) => p.value)) / total : 0,
    })),
  );
  const points = $derived(
    parts.map((part) => ({
      ...polar(50, R, part.start + part.share / 2),
      label: part.label,
      rows: [{ value: write(part.value), label: share(part.share) }],
    })),
  );
</script>

<ChartFrame
  bind:ref
  data-slot="donut-chart"
  table={{
    columns: [words.name, words.value, "%"],
    rows: parts.map((part) => ({ label: part.label, cells: [write(part.value), share(part.share)] })),
  }}
  {...rest}
>
  <div class="flex flex-wrap items-center gap-x-6 gap-y-4">
    <ChartPlot title={rest.title} hint={words.hint} {points} class="mx-auto size-40 shrink-0 rounded-full">
      {#snippet children(active)}
        <svg viewBox="0 0 100 100" class="size-full -rotate-90">
          {#each parts as part, i}
            <circle
              data-point={i}
              cx={50}
              cy={50}
              r={R}
              class={cn("fill-none stroke-current transition-opacity [pointer-events:stroke]", seriesTone(i), dim(active, i))}
              stroke-width={12}
              stroke-dasharray={`${Math.max(0, part.share * C - (part.share < 1 ? GAP : 0))} ${C}`}
              stroke-dashoffset={-part.start * C}
            ></circle>
          {/each}
        </svg>
        <span class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span class="text-h3 text-fg">{write(total)}</span>
          <span class="text-caption text-fg-muted">{centerLabel ?? words.total}</span>
        </span>
      {/snippet}
    </ChartPlot>
    <ChartLegend
      class="min-w-32 flex-1 flex-col flex-nowrap"
      items={parts.map((part, i) => ({ label: part.label, tone: seriesTone(i), value: share(part.share) }))}
    />
  </div>
</ChartFrame>
