<script setup lang="ts">
import { computed } from "vue";
import type { SeriesDatum } from "../area-chart";
import { ChartAxes, ChartBand, ChartFrame, ChartGrid, chartLabels, type ChartLabels, ChartLegend, ChartPlot } from "../chart-parts";
import { axisFormatter, type ChartFormat, formatter, niceTicks, percent, seriesTone, sum } from "../chart-utils";
import BarSlot from "./BarSlot.vue";

/** Bar Chart: grouped bars to compare series with each other, stacked bars to compare totals and their parts. */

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
  /** Names of the series, in the order of `values`. */
  series: string[];
  data: SeriesDatum[];
  /** `grouped` puts the bars of a place side by side, `stacked` on top of each other. */
  layout?: "grouped" | "stacked";
  /** Height of the plot in pixels. */
  height?: number;
}
const { title, description, format, locale, labels, series, data, layout = "grouped", height = 180 } = defineProps<Props>();

const words = computed(() => chartLabels(labels));
const write = computed(() => formatter(format, locale));
const stacked = computed(() => layout === "stacked");
const total = computed(() => stacked.value && series.length > 1);

/** From and to of every bar; in a stack, values below zero grow down from zero on their own. */
const bars = computed(() =>
  data.map((d) => {
    let [up, down] = [0, 0];
    return series.map((_, s) => {
      const value = d.values[s] ?? 0;
      if (!stacked.value) return [0, value] as const;
      const from = value < 0 ? down : up;
      if (value < 0) down += value;
      else up += value;
      return [from, from + value] as const;
    });
  }),
);
const all = computed(() => bars.value.flat(2));
const ticks = computed(() => niceTicks(Math.min(0, ...all.value), Math.max(0, ...all.value)));
const minMax = computed(() => [ticks.value[0], ticks.value[ticks.value.length - 1]]);

const points = computed(() =>
  data.map((d, i) => ({
    x: ((i + 0.5) / data.length) * 100,
    y: 100 - percent(Math.max(0, ...bars.value[i]!.flat()), minMax.value[0]!, minMax.value[1]!),
    label: d.label,
    rows: [
      ...series.map((name, s) => ({
        label: series.length > 1 ? name : undefined,
        value: write.value(d.values[s] ?? 0),
        tone: seriesTone(s),
      })),
      ...(total.value ? [{ label: words.value.total, value: write.value(sum(d.values)) }] : []),
    ],
  })),
);
</script>

<template>
  <ChartFrame
    data-slot="bar-chart"
    :table="{
      columns: [words.name, ...series, ...(total ? [words.total] : [])],
      rows: data.map((d) => ({
        label: d.label,
        cells: [...series.map((_, s) => write(d.values[s] ?? 0)), ...(total ? [write(sum(d.values))] : [])],
      })),
    }"
    :title="title"
    :description="description"
  >
    <ChartAxes
      :ticks="ticks"
      :tick-format="axisFormatter(format, locale, minMax[1])"
      :height="height"
      :across="data.map((d, i) => ({ at: points[i]!.x, text: d.label }))"
    >
      <ChartPlot :title="title" :hint="words.hint" :points="points" track="x" class="h-full">
        <template #default="{ active }">
          <ChartBand :index="active" :count="data.length" />
          <ChartGrid :ticks="ticks" />
          <div class="absolute inset-0 flex">
            <div v-for="(group, i) in bars" :key="i" class="flex min-w-0 flex-1 justify-center">
              <div class="flex w-3/4 justify-center gap-0.5">
                <BarSlot v-if="stacked" :bars="group" :min="minMax[0]!" :max="minMax[1]!" />
                <template v-else>
                  <BarSlot v-for="(bar, s) in group" :key="s" :bars="[bar]" :first="s" :min="minMax[0]!" :max="minMax[1]!" />
                </template>
              </div>
            </div>
          </div>
        </template>
      </ChartPlot>
    </ChartAxes>
    <ChartLegend v-if="series.length > 1" :items="series.map((label, s) => ({ label, tone: seriesTone(s) }))" />
  </ChartFrame>
</template>
