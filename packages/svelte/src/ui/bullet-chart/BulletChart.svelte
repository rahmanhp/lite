<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { ChartFrame, chartLabels, ChartPlot } from "../chart-parts";
  import { formatter, percent, seriesTone } from "../chart-utils";
  import { type BulletChartProps, LABELS, SHADES } from "./bullet-chart";

  /** Bullet Chart: a value against its target in one thin row, with ranges behind it, for a list of goals. */
  let { ref = $bindable(null), data, format, locale, labels, ...rest }: WithRef<BulletChartProps> = $props();

  const words = $derived({ ...LABELS, ...chartLabels(labels), ...labels });
  const write = $derived(formatter(format, locale));
  const rows = $derived(
    data.map((d) => {
      const max = d.max ?? Math.max(d.value, d.target ?? 0, ...(d.ranges ?? []));
      return {
        ...d,
        max,
        ends: [...(d.ranges ?? []).filter((end) => end < max), max],
        at: (value: number) => Math.min(100, Math.max(0, percent(value, 0, max))),
      };
    }),
  );
</script>

<ChartFrame
  bind:ref
  data-slot="bullet-chart"
  table={{
    columns: [words.name, words.value, words.target],
    rows: data.map((d) => ({ label: d.label, cells: [write(d.value), d.target === undefined ? "–" : write(d.target)] })),
  }}
  {...rest}
>
  <ChartPlot
    title={rest.title}
    hint={words.hint}
    track="y"
    class="flex flex-col"
    points={rows.map((row, i) => ({
      x: row.at(row.value),
      y: ((i + 0.5) / rows.length) * 100,
      label: row.label,
      rows: [
        { value: write(row.value), tone: seriesTone(0) },
        ...(row.target === undefined ? [] : [{ value: write(row.target), label: words.target }]),
      ],
    }))}
  >
    {#snippet children()}
      {#each rows as row, i}
        <div data-point={i} class="flex flex-col gap-1.5 py-2 first:pt-0 last:pb-0">
          <span class="flex items-baseline justify-between gap-3 text-caption">
            <span class="text-fg-muted">{row.label}</span>
            <span class="font-semibold text-fg tabular-nums">{write(row.value)}</span>
          </span>
          <span class="relative flex h-5 items-center">
            <!-- The widest range first, so the shorter ones lie on top of it. -->
            {#each row.ends.map((end, r) => ({ end, r })).reverse() as { end, r } (r)}
              <span
                class={cn("absolute inset-y-0 left-0 rounded-sm", SHADES[Math.max(0, SHADES.length - row.ends.length + r)])}
                style:width={`${row.at(end)}%`}
              ></span>
            {/each}
            <span class={cn("absolute left-0 h-2 rounded-r-sm bg-current", seriesTone(0))} style:width={`${row.at(row.value)}%`}></span>
            {#if row.target !== undefined}
              <span
                class="absolute inset-y-0.5 w-0.5 -translate-x-1/2 rounded-full bg-fg"
                style:left={`clamp(1px, ${row.at(row.target)}%, calc(100% - 1px))`}
              ></span>
            {/if}
          </span>
        </div>
      {/each}
    {/snippet}
  </ChartPlot>
  <span aria-hidden="true" class="flex items-center gap-1.5 text-caption text-fg-muted">
    <span class="h-3 w-0.5 rounded-full bg-fg"></span>
    {words.target}
  </span>
</ChartFrame>
