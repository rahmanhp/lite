<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { ChartFrame, chartLabels, ChartPlot } from "../chart-parts";
  import { dim, formatter, sum } from "../chart-utils";
  import { layout, type TreemapProps, WIDTH } from "./treemap";

  /** Treemap: many parts of one whole as tiles, the largest first, when a donut would have too many. */
  let { ref = $bindable(null), data, height = 220, format, locale, labels, ...rest }: WithRef<TreemapProps> = $props();

  const words = $derived(chartLabels(labels));
  const write = $derived(formatter(format, locale));
  const share = $derived(formatter({ style: "percent", maximumFractionDigits: 1 }, locale));
  const items = $derived(data.filter((d) => d.value > 0).sort((a, b) => b.value - a.value));
  const total = $derived(sum(items.map((item) => item.value)));
  const tiles = $derived(layout(items, WIDTH, height));
</script>

<ChartFrame
  bind:ref
  data-slot="treemap"
  table={{
    columns: [words.name, words.value, "%"],
    rows: items.map((item) => ({ label: item.label, cells: [write(item.value), share(item.value / total)] })),
  }}
  {...rest}
>
  <div style:height={`${height}px`}>
    <ChartPlot
      title={rest.title}
      hint={words.hint}
      class="h-full"
      points={tiles.map((tile) => ({
        x: ((tile.x + tile.w / 2) / WIDTH) * 100,
        y: ((tile.y + tile.h / 2) / height) * 100,
        label: tile.label,
        rows: [{ value: write(tile.value), label: share(tile.value / total) }],
      }))}
    >
      {#snippet children(active)}
        {#each tiles as tile, i}
          <span
            data-point={i}
            class={cn("absolute p-px transition-opacity", dim(active, i))}
            style:left={`${(tile.x / WIDTH) * 100}%`}
            style:top={`${(tile.y / height) * 100}%`}
            style:width={`${(tile.w / WIDTH) * 100}%`}
            style:height={`${(tile.h / height) * 100}%`}
          >
            <span class="@container flex size-full flex-col overflow-hidden rounded-sm bg-primary text-caption text-primary-fg">
              <!-- A tile too small for its words stays empty: the tooltip and the table say what it is. -->
              {#if tile.h >= 28 && tile.w >= tile.label.length * 7 + 16}
                <span class="hidden truncate px-2 pt-1.5 font-medium @min-[3.5rem]:block">{tile.label}</span>
              {/if}
              {#if tile.h >= 46 && tile.w >= 56}
                <span class="hidden px-2 tabular-nums @min-[3.5rem]:block">{share(tile.value / total)}</span>
              {/if}
            </span>
          </span>
        {/each}
      {/snippet}
    </ChartPlot>
  </div>
</ChartFrame>
