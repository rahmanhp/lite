<script setup lang="ts">
import { computed } from "vue";
import { cn } from "@/lib/cn";
import { ChartAxes, ChartBand, ChartFrame, ChartGrid, chartLabels, type ChartLabels, ChartLegend, ChartPlot } from "../chart-parts";
import { axisFormatter, type ChartFormat, formatter, niceTicks, percent, STATUS_TONES } from "../chart-utils";
import { type Candle, LABELS } from "./candlestick-chart";

/** Candlestick Chart: the open, high, low and close of a price per day. Days up are hollow, days down are filled. */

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
  data: Candle[];
  /** Height of the plot in pixels. */
  height?: number;
  labels?: Partial<ChartLabels & typeof LABELS>;
}
const { title, description, format, locale, data, height = 220, labels } = defineProps<Props>();

const words = computed(() => ({ ...LABELS, ...chartLabels(labels), ...labels }));
const write = computed(() => formatter(format, locale));
const ticks = computed(() => niceTicks(Math.min(...data.map((d) => d.low)), Math.max(...data.map((d) => d.high))));
const minMax = computed(() => [ticks.value[0], ticks.value[ticks.value.length - 1]]);
const at = (value: number) => percent(value, minMax.value[0]!, minMax.value[1]!);

const points = computed(() =>
  data.map((d, i) => ({
    x: ((i + 0.5) / data.length) * 100,
    y: 100 - at(d.high),
    label: d.label,
    rows: [
      { value: write.value(d.open), label: words.value.open },
      { value: write.value(d.high), label: words.value.high },
      { value: write.value(d.low), label: words.value.low },
      { value: write.value(d.close), label: words.value.close },
    ],
  })),
);
</script>

<template>
  <ChartFrame
    data-slot="candlestick-chart"
    :table="{
      columns: [words.name, words.open, words.high, words.low, words.close],
      rows: data.map((d) => ({ label: d.label, cells: [d.open, d.high, d.low, d.close].map((value) => write(value)) })),
    }"
    :title="title"
    :description="description"
  >
    <ChartAxes
      thin
      :ticks="ticks"
      :tick-format="axisFormatter(format, locale, minMax[1])"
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
            :class="cn('absolute inset-y-0 flex justify-center', d.close >= d.open ? STATUS_TONES.success : STATUS_TONES.danger)"
            :style="{ left: `${(i / data.length) * 100}%`, width: `${100 / data.length}%` }"
          >
            <span class="absolute w-px bg-current" :style="{ bottom: `${at(d.low)}%`, height: `${at(d.high) - at(d.low)}%` }"></span>
            <span
              :class="cn('absolute w-3/5 max-w-3 border border-current', d.close >= d.open ? 'bg-bg' : 'bg-current')"
              :style="{ bottom: `${at(Math.min(d.open, d.close))}%`, height: `max(2px, ${Math.abs(at(d.close) - at(d.open))}%)` }"
            ></span>
          </div>
        </template>
      </ChartPlot>
    </ChartAxes>
    <ChartLegend
      :items="[
        { label: words.up, tone: cn(STATUS_TONES.success, 'border border-current bg-transparent') },
        { label: words.down, tone: STATUS_TONES.danger },
      ]"
    />
  </ChartFrame>
</template>
