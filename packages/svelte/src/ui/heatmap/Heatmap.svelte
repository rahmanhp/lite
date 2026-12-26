<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { ChartFrame, chartLabels, ChartPlot } from "../chart-parts";
  import { formatter } from "../chart-utils";
  import { type HeatmapProps, LABELS, STEPS } from "./heatmap";

  /** Heatmap: a grid where a darker cell is a higher number, to find busy hours or how groups come back over time. */
  let { ref = $bindable(null), columns, rows, showValues = false, format, locale, labels, ...rest }: WithRef<HeatmapProps> = $props();

  const words = $derived({ ...LABELS, ...chartLabels(labels), ...labels });
  const write = $derived(formatter(format, locale));
  const values = $derived(rows.flatMap((row) => row.values.filter((value) => value !== null)));
  const low = $derived(Math.min(...values));
  const high = $derived(Math.max(...values));
  const step = (value: number) =>
    high === low ? 0 : Math.min(STEPS.length - 1, Math.floor(((value - low) / (high - low)) * STEPS.length));
  const every = $derived(showValues ? 1 : Math.ceil(columns.length / 12));
  const points = $derived(
    rows.flatMap((row, r) =>
      columns.map((column, c) => ({
        x: ((c + 0.5) / columns.length) * 100,
        y: ((r + 0.5) / rows.length) * 100,
        label: `${row.label}, ${column}`,
        rows: [{ value: row.values[c] == null ? "–" : write(row.values[c]) }],
      })),
    ),
  );
</script>

<ChartFrame
  bind:ref
  data-slot="heatmap"
  table={{
    columns: [words.name, ...columns],
    rows: rows.map((row) => ({ label: row.label, cells: columns.map((_, c) => (row.values[c] == null ? "–" : write(row.values[c]))) })),
  }}
  {...rest}
>
  <div class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-caption text-fg-muted">
    <div aria-hidden="true" class="col-start-2 flex">
      {#each columns as column, c}
        {#if c % every === 0}
          <span
            class="min-w-0 text-center whitespace-nowrap"
            style:width={`${(100 / columns.length) * every}%`}
            style:text-align={every > 1 ? "left" : undefined}
          >
            {column}
          </span>
        {/if}
      {/each}
    </div>
    <div aria-hidden="true" class="flex flex-col">
      {#each rows as row, r}
        <span class="flex flex-1 items-center whitespace-nowrap">
          {row.label}
        </span>
      {/each}
    </div>
    <ChartPlot title={rest.title} hint={words.hint} {points} step={columns.length}>
      {#snippet children(active)}
        {#each rows as row, r}
          <div class="flex">
            {#each columns, c}
              {@const value = row.values[c]}
              {@const index = r * columns.length + c}
              <span data-point={value == null ? undefined : index} class={cn("flex min-w-0 flex-1 p-px", showValues ? "h-8" : "h-6")}>
                <span
                  class={cn(
                    "flex min-w-0 flex-1 items-center justify-center rounded-sm tabular-nums",
                    value == null ? "" : STEPS[step(value)],
                    active === index && "outline-2 outline-fg",
                  )}
                >
                  {#if showValues && value != null}
                    {write(value)}
                  {/if}
                </span>
              </span>
            {/each}
          </div>
        {/each}
      {/snippet}
    </ChartPlot>
    <div aria-hidden="true" class="col-start-2 flex items-center justify-end gap-1 pt-1.5">
      <span class="pr-1">{words.less}</span>
      {#each STEPS as color (color)}
        <span class={cn("size-3 rounded-sm", color)}></span>
      {/each}
      <span class="pl-1">{words.more}</span>
    </div>
  </div>
</ChartFrame>
