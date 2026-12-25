<script setup lang="ts">
import { computed } from "vue";
import { cn } from "@/lib/cn";
import { ChartFrame, chartLabels, type ChartLabels, ChartPlot } from "../chart-parts";
import { type ChartFormat, formatter } from "../chart-utils";
import { LABELS, STEPS } from "./heatmap";

/** Heatmap: a grid where a darker cell is a higher number, to find busy hours or how groups come back over time. */

/** Passed on as they are. */
interface Inherited {
  /** Shows the table with the numbers under the chart. Screen readers always get it. */
  showTable?: boolean;
}
interface Props extends /* @vue-ignore */ Inherited {
  /** Says what the chart measures, such as "Visitors". */
  title: string;
  /** How numbers are written: `Intl.NumberFormat` options or a function. */
  format?: ChartFormat;
  locale?: string;
  /** One line under the title, such as the period. */
  description?: string;
  /** Names across the top, such as hours. */
  columns: string[];
  /** A row per name; `null` leaves a cell empty. */
  rows: { label: string; values: (number | null)[] }[];
  /** Writes the number in every cell. Use it with eight columns or fewer. */
  showValues?: boolean;
  labels?: Partial<ChartLabels & typeof LABELS>;
}
const { title, description, format, locale, columns, rows, showValues = false, labels } = defineProps<Props>();

const words = computed(() => ({ ...LABELS, ...chartLabels(labels), ...labels }));
const write = computed(() => formatter(format, locale));
const values = computed(() => rows.flatMap((row) => row.values.filter((value) => value !== null)));
const low = computed(() => Math.min(...values.value));
const high = computed(() => Math.max(...values.value));
const step = (value: number) =>
  high.value === low.value ? 0 : Math.min(STEPS.length - 1, Math.floor(((value - low.value) / (high.value - low.value)) * STEPS.length));
const every = computed(() => (showValues ? 1 : Math.ceil(columns.length / 12)));

const points = computed(() =>
  rows.flatMap((row, r) =>
    columns.map((column, c) => ({
      x: ((c + 0.5) / columns.length) * 100,
      y: ((r + 0.5) / rows.length) * 100,
      label: `${row.label}, ${column}`,
      rows: [{ value: row.values[c] == null ? "–" : write.value(row.values[c]) }],
    })),
  ),
);
</script>

<template>
  <ChartFrame
    data-slot="heatmap"
    :table="{
      columns: [words.name, ...columns],
      rows: rows.map((row) => ({ label: row.label, cells: columns.map((_, c) => (row.values[c] == null ? '–' : write(row.values[c]))) })),
    }"
    :title="title"
    :description="description"
  >
    <div class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-caption text-fg-muted">
      <div aria-hidden="true" class="col-start-2 flex">
        <template v-for="(column, c) in columns" :key="c">
          <span
            v-if="c % every === 0"
            class="min-w-0 text-center whitespace-nowrap"
            :style="{ width: `${(100 / columns.length) * every}%`, textAlign: every > 1 ? 'left' : undefined }"
          >
            {{ column }}
          </span>
        </template>
      </div>
      <div aria-hidden="true" class="flex flex-col">
        <span v-for="(row, r) in rows" :key="r" class="flex flex-1 items-center whitespace-nowrap">{{ row.label }}</span>
      </div>
      <ChartPlot :title="title" :hint="words.hint" :points="points" :step="columns.length">
        <template #default="{ active }">
          <div v-for="(row, r) in rows" :key="r" class="flex">
            <span
              v-for="(_, c) in columns"
              :key="c"
              :data-point="row.values[c] == null ? undefined : r * columns.length + c"
              :class="cn('flex min-w-0 flex-1 p-px', showValues ? 'h-8' : 'h-6')"
            >
              <span
                :class="
                  cn(
                    'flex min-w-0 flex-1 items-center justify-center rounded-sm tabular-nums',
                    row.values[c] == null ? '' : STEPS[step(row.values[c])],
                    active === r * columns.length + c && 'outline-2 outline-fg',
                  )
                "
              >
                <template v-if="showValues && row.values[c] != null">{{ write(row.values[c]) }}</template>
              </span>
            </span>
          </div>
        </template>
      </ChartPlot>
      <div aria-hidden="true" class="col-start-2 flex items-center justify-end gap-1 pt-1.5">
        <span class="pr-1">{{ words.less }}</span>
        <span v-for="color in STEPS" :key="color" :class="cn('size-3 rounded-sm', color)"></span>
        <span class="pl-1">{{ words.more }}</span>
      </div>
    </div>
  </ChartFrame>
</template>
