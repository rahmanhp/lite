<script setup lang="ts">
import { computed } from "vue";
import { cn } from "@/lib/cn";
import { ChartAxes, ChartFrame, ChartGrid, chartLabels, type ChartLabels, ChartLegend, ChartPlot } from "../chart-parts";
import { axisFormatter, type ChartFormat, formatter, niceTicks, percent, seriesTone } from "../chart-utils";
import type { ScatterSeries } from "./scatter-chart";

/** Scatter Chart: one dot per item on two measures, to see if they move together and which items stand out. */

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
  /** Up to three groups. */
  series: ScatterSeries[];
  /** What the horizontal axis measures. */
  xLabel: string;
  /** What the vertical axis measures. */
  yLabel: string;
  /** How numbers on the horizontal axis are written; `format` is for the vertical one. */
  xFormat?: ChartFormat;
  /** Height of the plot in pixels. */
  height?: number;
}
const { title, description, format, locale, labels, series, xLabel, yLabel, xFormat, height = 220 } = defineProps<Props>();

const words = computed(() => chartLabels(labels));
const writeX = computed(() => formatter(xFormat, locale));
const writeY = computed(() => formatter(format, locale));
const dots = computed(() => series.flatMap((group, s) => group.points.map((point) => ({ ...point, s, name: point.label ?? group.name }))));
const across = computed(() => niceTicks(Math.min(...dots.value.map((dot) => dot.x)), Math.max(...dots.value.map((dot) => dot.x))));
const ticks = computed(() => niceTicks(Math.min(...dots.value.map((dot) => dot.y)), Math.max(...dots.value.map((dot) => dot.y))));
const x = (value: number) => percent(value, across.value[0]!, across.value[across.value.length - 1]!);
const y = (value: number) => 100 - percent(value, ticks.value[0]!, ticks.value[ticks.value.length - 1]!);
const tickX = computed(() => axisFormatter(xFormat, locale, across.value.at(-1)));
</script>

<template>
  <ChartFrame
    data-slot="scatter-chart"
    :table="{
      columns: [words.name, xLabel, yLabel],
      rows: dots.map((dot) => ({ label: dot.name, cells: [writeX(dot.x), writeY(dot.y)] })),
    }"
    :title="title"
    :description="description"
  >
    <div class="flex flex-col gap-1 text-caption text-fg-muted">
      <span aria-hidden="true">{{ yLabel }}</span>
      <ChartAxes
        :ticks="ticks"
        :tick-format="axisFormatter(format, locale, ticks.at(-1))"
        :height="height"
        :across="across.map((tick) => ({ at: x(tick), text: tickX(tick) }))"
      >
        <ChartPlot
          :title="title"
          :hint="words.hint"
          track="xy"
          class="h-full"
          :points="
            dots.map((dot) => ({
              x: x(dot.x),
              y: y(dot.y),
              label: dot.name,
              rows: [
                { value: writeX(dot.x), label: xLabel },
                { value: writeY(dot.y), label: yLabel },
              ],
            }))
          "
        >
          <template #default="{ active }">
            <ChartGrid :ticks="ticks" />
            <span
              v-for="(dot, i) in dots"
              :key="i"
              :class="
                cn(
                  'absolute size-2.5 -translate-1/2 rounded-full bg-current ring-2 ring-bg transition-transform',
                  seriesTone(dot.s),
                  active === i && 'z-1 scale-150',
                )
              "
              :style="{ left: `${x(dot.x)}%`, top: `${y(dot.y)}%` }"
            ></span>
          </template>
        </ChartPlot>
      </ChartAxes>
      <span aria-hidden="true" class="text-right">{{ xLabel }}</span>
    </div>
    <ChartLegend v-if="series.length > 1" :items="series.map((group, s) => ({ label: group.name, tone: seriesTone(s) }))" />
  </ChartFrame>
</template>
