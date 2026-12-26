<script setup lang="ts">
import { computed } from "vue";
import { cn } from "@/lib/cn";
import { ChartAxes, ChartBand, ChartFrame, ChartGrid, chartLabels, type ChartLabels, ChartPlot } from "../chart-parts";
import { axisFormatter, type ChartFormat, formatter, niceTicks, percent, seriesTone } from "../chart-utils";
import { type BoxDatum, LABELS } from "./box-plot";

/** Box Plot: how values are spread in each group. The box holds the middle half, the line in it is the median. */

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
  data: BoxDatum[];
  /** Height of the plot in pixels. */
  height?: number;
  labels?: Partial<ChartLabels & typeof LABELS>;
}
const { title, description, format, locale, data, height = 220, labels } = defineProps<Props>();

const words = computed(() => ({ ...LABELS, ...chartLabels(labels), ...labels }));
const write = computed(() => formatter(format, locale));
const all = computed(() => data.flatMap((d) => [d.min, d.max, ...(d.outliers ?? [])]));
const ticks = computed(() => niceTicks(Math.min(...all.value), Math.max(...all.value)));
const lowHigh = computed(() => [ticks.value[0], ticks.value[ticks.value.length - 1]]);
const at = (value: number) => percent(value, lowHigh.value[0]!, lowHigh.value[1]!);
const list = (values: number[] = []) => values.map((value) => write.value(value)).join(", ") || "–";

const points = computed(() =>
  data.map((d, i) => ({
    x: ((i + 0.5) / data.length) * 100,
    y: 100 - at(d.max),
    label: d.label,
    rows: [
      { value: write.value(d.max), label: words.value.max },
      { value: write.value(d.q3), label: words.value.q3 },
      { value: write.value(d.median), label: words.value.median },
      { value: write.value(d.q1), label: words.value.q1 },
      { value: write.value(d.min), label: words.value.min },
      ...(d.outliers?.length ? [{ value: list(d.outliers), label: words.value.outliers }] : []),
    ],
  })),
);
</script>

<template>
  <ChartFrame
    data-slot="box-plot"
    :table="{
      columns: [words.name, words.min, words.q1, words.median, words.q3, words.max, words.outliers],
      rows: data.map((d) => ({
        label: d.label,
        cells: [...[d.min, d.q1, d.median, d.q3, d.max].map((value) => write(value)), list(d.outliers)],
      })),
    }"
    :title="title"
    :description="description"
  >
    <ChartAxes
      :ticks="ticks"
      :tick-format="axisFormatter(format, locale, lowHigh[1])"
      :height="height"
      :across="data.map((d, i) => ({ at: points[i]!.x, text: d.label }))"
    >
      <ChartPlot :title="title" :hint="words.hint" :points="points" track="x" class="h-full">
        <template #default="{ active }">
          <ChartBand :index="active" :count="data.length" />
          <ChartGrid :ticks="ticks" />
          <div
            v-for="(d, i) in data"
            :key="i"
            :class="cn('absolute inset-y-0 flex justify-center', seriesTone(0))"
            :style="{ left: `${(i / data.length) * 100}%`, width: `${100 / data.length}%` }"
          >
            <span class="absolute w-px bg-current" :style="{ bottom: `${at(d.min)}%`, height: `${at(d.max) - at(d.min)}%` }"></span>
            <span
              v-for="(end, e) in [d.min, d.max]"
              :key="e"
              class="absolute h-px w-3 bg-current"
              :style="{ bottom: `${at(end)}%` }"
            ></span>
            <span class="absolute w-3/5 max-w-8 rounded-sm bg-bg" :style="{ bottom: `${at(d.q1)}%`, height: `${at(d.q3) - at(d.q1)}%` }">
              <span class="block size-full rounded-sm border border-current bg-primary/20"></span>
            </span>
            <span class="absolute h-0.5 w-3/5 max-w-8 translate-y-1/2 bg-current" :style="{ bottom: `${at(d.median)}%` }"></span>
            <span
              v-for="(value, o) in d.outliers"
              :key="o"
              class="absolute size-1.5 translate-y-1/2 rounded-full border border-current bg-bg"
              :style="{ bottom: `${at(value)}%` }"
            ></span>
          </div>
        </template>
      </ChartPlot>
    </ChartAxes>
  </ChartFrame>
</template>
