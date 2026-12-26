<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { ChartFrame, chartLabels, ChartPlot } from "../chart-parts";
  import { dim, formatter, seriesTone } from "../chart-utils";
  import { type FunnelChartProps, LABELS } from "./funnel-chart";

  /** Funnel Chart: how many people are left at every step, and where most of them stop. */
  let { ref = $bindable(null), data, format, locale, labels, ...rest }: WithRef<FunnelChartProps> = $props();

  const words = $derived({ ...LABELS, ...chartLabels(labels), ...labels });
  const write = $derived(formatter(format, locale));
  const share = $derived(formatter({ style: "percent" }, locale));
  const first = $derived(data[0]?.value || 1);
  const steps = $derived(
    data.map((d, i) => ({
      ...d,
      width: (d.value / first) * 100,
      next: ((data[i + 1]?.value ?? d.value) / first) * 100,
      ofFirst: share(d.value / first),
      ofPrevious: i > 0 && data[i - 1].value > 0 ? share(d.value / data[i - 1].value) : "–",
    })),
  );
</script>

<ChartFrame
  bind:ref
  data-slot="funnel-chart"
  table={{
    columns: [words.name, words.value, `% ${words.ofFirst}`, `% ${words.ofPrevious}`],
    rows: steps.map((step) => ({ label: step.label, cells: [write(step.value), step.ofFirst, step.ofPrevious] })),
  }}
  {...rest}
>
  <ChartPlot
    title={rest.title}
    hint={words.hint}
    track="y"
    class="flex flex-col gap-0.5"
    points={steps.map((step, i) => ({
      x: 50,
      y: ((i + 0.5) / steps.length) * 100,
      label: step.label,
      rows: [
        { value: write(step.value) },
        { value: step.ofFirst, label: words.ofFirst },
        ...(i > 0 ? [{ value: step.ofPrevious, label: words.ofPrevious }] : []),
      ],
    }))}
  >
    {#snippet children(active)}
      {#each steps as step, i}
        <div
          data-point={i}
          class={cn(
            "grid h-11 grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)] items-center gap-2 text-caption transition-opacity",
            dim(active, i),
          )}
        >
          <span class="text-fg-muted">{step.label}</span>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" class={cn("size-full", seriesTone(0))}>
            <polygon
              points={`${50 - step.width / 2},0 ${50 + step.width / 2},0 ${50 + step.next / 2},100 ${50 - step.next / 2},100`}
              class="fill-current"
            ></polygon>
          </svg>
          <span class="text-right">
            <span class="font-semibold text-fg tabular-nums">{write(step.value)}</span><span class="block text-fg-muted tabular-nums">
              {step.ofFirst}
            </span>
          </span>
        </div>
      {/each}
    {/snippet}
  </ChartPlot>
</ChartFrame>
