<script setup lang="ts">
import { computed } from "vue";
import { cn } from "@/lib/cn";
import { ChartFrame, chartLabels, type ChartLabels, ChartPlot } from "../chart-parts";
import { type ChartFormat, dim, formatter, sum } from "../chart-utils";
import type { ChartItem } from "../donut-chart";
import { layout, WIDTH } from "./treemap";

/** Treemap: many parts of one whole as tiles, the largest first, when a donut would have too many. */

/** Passed on as they are. */
interface Inherited {
  /** Shows the table with the numbers under the chart. Screen readers always get it. */
  showTable?: boolean;
}
interface Props extends /* @vue-ignore */ Inherited {
  /** Says what the chart measures, such as "Visitors". */
  title: string;
  /** One line under the title, such as the period. */
  description?: string;
  /** How numbers are written: `Intl.NumberFormat` options or a function. */
  format?: ChartFormat;
  locale?: string;
  /** Replaces the built-in words. */
  labels?: Partial<ChartLabels>;
  data: ChartItem[];
  /** Height of the plot in pixels. */
  height?: number;
}
const { title, description, format, locale, labels, data, height = 220 } = defineProps<Props>();

const words = computed(() => chartLabels(labels));
const write = computed(() => formatter(format, locale));
const share = computed(() => formatter({ style: "percent", maximumFractionDigits: 1 }, locale));
const items = computed(() => data.filter((d) => d.value > 0).sort((a, b) => b.value - a.value));
const total = computed(() => sum(items.value.map((item) => item.value)));
const tiles = computed(() => layout(items.value, WIDTH, height));
</script>

<template>
  <ChartFrame
    data-slot="treemap"
    :table="{
      columns: [words.name, words.value, '%'],
      rows: items.map((item) => ({ label: item.label, cells: [write(item.value), share(item.value / total)] })),
    }"
    :title="title"
    :description="description"
  >
    <div :style="{ height: `${height}px` }">
      <ChartPlot
        :title="title"
        :hint="words.hint"
        class="h-full"
        :points="
          tiles.map((tile) => ({
            x: ((tile.x + tile.w / 2) / WIDTH) * 100,
            y: ((tile.y + tile.h / 2) / height) * 100,
            label: tile.label,
            rows: [{ value: write(tile.value), label: share(tile.value / total) }],
          }))
        "
      >
        <template #default="{ active }">
          <span
            v-for="(tile, i) in tiles"
            :key="i"
            :data-point="i"
            :class="cn('absolute p-px transition-opacity', dim(active, i))"
            :style="{
              left: `${(tile.x / WIDTH) * 100}%`,
              top: `${(tile.y / height) * 100}%`,
              width: `${(tile.w / WIDTH) * 100}%`,
              height: `${(tile.h / height) * 100}%`,
            }"
          >
            <span class="@container flex size-full flex-col overflow-hidden rounded-sm bg-primary text-caption text-primary-fg">
              <!-- A tile too small for its words stays empty: the tooltip and the table say what it is. -->
              <span
                v-if="tile.h >= 28 && tile.w >= tile.label.length * 7 + 16"
                class="hidden truncate px-2 pt-1.5 font-medium @min-[3.5rem]:block"
              >
                {{ tile.label }}
              </span>
              <span v-if="tile.h >= 46 && tile.w >= 56" class="hidden px-2 tabular-nums @min-[3.5rem]:block">
                {{ share(tile.value / total) }}
              </span>
            </span>
          </span>
        </template>
      </ChartPlot>
    </div>
  </ChartFrame>
</template>
