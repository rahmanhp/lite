<script setup lang="ts">
import { computed } from "vue";
import { cn } from "@/lib/cn";
import { ChartAxes, ChartFrame, ChartGrid, chartLabels, type ChartLabels, ChartLegend, ChartPlot } from "../chart-parts";
import { axisFormatter, type ChartFormat, formatter, niceTicks, percent, seriesTone, sum } from "../chart-utils";
import type { SeriesDatum } from "./area-chart";

/** Area Chart: lines over a light fill for a trend over time, with one series or a few, side by side or stacked. */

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
  /** Adds the series up, so the top line is the total. */
  stacked?: boolean;
  /** Height of the plot in pixels. */
  height?: number;
}
const { title, description, format, locale, labels, series, data, stacked = false, height = 180 } = defineProps<Props>();

const words = computed(() => chartLabels(labels));
const write = computed(() => formatter(format, locale));
const total = computed(() => stacked && series.length > 1);

/** Bottom and top of every series at every place. */
const layers = computed(() =>
  series.map((_, s) =>
    data.map((d) => {
      const base = stacked ? sum(d.values.slice(0, s)) : 0;
      return [base, base + (d.values[s] ?? 0)] as const;
    }),
  ),
);
const all = computed(() => layers.value.flat(2));
const ticks = computed(() => niceTicks(Math.min(0, ...all.value), Math.max(0, ...all.value)));
const minMax = computed(() => [ticks.value[0], ticks.value[ticks.value.length - 1]]);
const x = (i: number) => (data.length > 1 ? (i / (data.length - 1)) * 100 : 50);
const y = (value: number) => 100 - percent(value, minMax.value[0]!, minMax.value[1]!);

const points = computed(() =>
  data.map((d, i) => ({
    x: x(i),
    y: Math.min(...layers.value.map((layer) => y(layer[i]![1]))),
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
    data-slot="area-chart"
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
      thin
      :ticks="ticks"
      :tick-format="axisFormatter(format, locale, minMax[1])"
      :height="height"
      :across="data.map((d, i) => ({ at: x(i), text: d.label }))"
    >
      <ChartPlot :title="title" :hint="words.hint" :points="points" track="x" class="h-full">
        <template #default="{ active }">
          <ChartGrid :ticks="ticks" />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="absolute inset-0 size-full overflow-visible">
            <g v-for="(layer, s) in layers" :key="s" :class="seriesTone(s)">
              <!-- Fills on top of each other turn muddy, so only the first series has one when they are side by side. -->
              <polygon
                v-if="stacked || s === 0"
                :points="
                  [
                    ...layer.map(([, value], i) => `${x(i)},${y(value)}`),
                    ...layer.map(([value], i) => `${x(i)},${y(value)}`).reverse(),
                  ].join(' ')
                "
                :class="cn('fill-current', stacked ? 'opacity-25' : 'opacity-10')"
              ></polygon>
              <polyline
                :points="layer.map(([, value], i) => `${x(i)},${y(value)}`).join(' ')"
                class="fill-none stroke-current"
                :stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                vector-effect="non-scaling-stroke"
              ></polyline>
            </g>
          </svg>
          <template v-if="active !== null">
            <div class="absolute inset-y-0 w-px -translate-x-1/2 bg-line-strong" :style="{ left: `${x(active)}%` }"></div>
            <span
              v-for="(layer, s) in layers"
              :key="s"
              :class="cn('absolute size-2 -translate-1/2 rounded-full bg-current ring-2 ring-bg', seriesTone(s))"
              :style="{ left: `${x(active)}%`, top: `${y(layer[active]![1])}%` }"
            ></span>
          </template>
        </template>
      </ChartPlot>
    </ChartAxes>
    <ChartLegend v-if="series.length > 1" :items="series.map((label, s) => ({ label, tone: seriesTone(s) }))" />
  </ChartFrame>
</template>
