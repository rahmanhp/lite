<script setup lang="ts">
import { computed } from "vue";
import { cn } from "@/lib/cn";
import type { SeriesDatum } from "../area-chart";
import { ChartFrame, chartLabels, type ChartLabels, ChartLegend, ChartPlot } from "../chart-parts";
import { type ChartFormat, formatter, niceTicks, polar, seriesTone } from "../chart-utils";
import { R, RINGS } from "./radar-chart";

/** Radar Chart: a few things scored on the same measures, to compare the shape of each. */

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
  /** Up to three series, or the shapes hide each other. */
  series: string[];
  /** Three or more measures, all on the same scale. */
  data: SeriesDatum[];
  /** The value at the edge; by default a round number above the highest one. */
  max?: number;
}
const { title, description, format, locale, labels, series, data, max } = defineProps<Props>();

const words = computed(() => chartLabels(labels));
const write = computed(() => formatter(format, locale));
const top = computed(() => max ?? niceTicks(0, Math.max(...data.flatMap((d) => d.values))).at(-1)!);
const at = (i: number, value: number) => polar(50, R * Math.min(1, Math.max(0, value / top.value)), i / data.length);
const shape = (value: (i: number) => number) =>
  data
    .map((_, i) => at(i, value(i)))
    .map((p) => `${p.x},${p.y}`)
    .join(" ");

const points = computed(() =>
  data.map((d, i) => ({
    ...at(i, Math.max(...d.values)),
    label: d.label,
    rows: series.map((name, s) => ({
      label: series.length > 1 ? name : undefined,
      value: write.value(d.values[s] ?? 0),
      tone: seriesTone(s),
    })),
  })),
);
</script>

<template>
  <ChartFrame
    data-slot="radar-chart"
    :table="{
      columns: [words.name, ...series],
      rows: data.map((d) => ({ label: d.label, cells: series.map((_, s) => write(d.values[s] ?? 0)) })),
    }"
    :title="title"
    :description="description"
  >
    <ChartPlot :title="title" :hint="words.hint" :points="points" track="xy" class="mx-auto -mb-3 aspect-square w-full max-w-60">
      <template #default="{ active }">
        <svg viewBox="0 0 100 100" class="size-full overflow-visible">
          <polygon
            v-for="ring in RINGS"
            :key="ring"
            :points="shape(() => top * ring)"
            class="fill-none stroke-line"
            vector-effect="non-scaling-stroke"
          ></polygon>
          <line
            v-for="(_, i) in data"
            :key="i"
            :x1="50"
            :y1="50"
            :x2="at(i, top).x"
            :y2="at(i, top).y"
            :class="active === i ? 'stroke-fg-muted' : 'stroke-line'"
            vector-effect="non-scaling-stroke"
          ></line>
          <polygon
            v-for="(_, s) in series"
            :key="s"
            :points="shape((i) => data[i]!.values[s] ?? 0)"
            :class="cn('fill-current stroke-current [fill-opacity:0.1]', seriesTone(s))"
            :stroke-width="2"
            stroke-linejoin="round"
            vector-effect="non-scaling-stroke"
          ></polygon>
        </svg>
        <span
          v-for="(d, i) in data"
          :key="i"
          :class="cn('absolute text-caption whitespace-nowrap', active === i ? 'text-fg' : 'text-fg-muted')"
          :style="{
            left: `${polar(50, R + 4, i / data.length).x}%`,
            top: `${polar(50, R + 4, i / data.length).y}%`,
            translate: `${Math.round((polar(50, R + 4, i / data.length).x - 50) * 10) / 10 > 5 ? '0' : Math.round((polar(50, R + 4, i / data.length).x - 50) * 10) / 10 < -5 ? '-100%' : '-50%'} ${polar(50, R + 4, i / data.length).y < 30 ? '-80%' : polar(50, R + 4, i / data.length).y > 70 ? '-10%' : '-50%'}`,
          }"
        >
          {{ d.label }}
        </span>
        <template v-if="active !== null">
          <span
            v-for="(_, s) in series"
            :key="s"
            :class="cn('absolute size-2 -translate-1/2 rounded-full bg-current ring-2 ring-bg', seriesTone(s))"
            :style="{ left: `${at(active, data[active]!.values[s] ?? 0).x}%`, top: `${at(active, data[active]!.values[s] ?? 0).y}%` }"
          ></span>
        </template>
      </template>
    </ChartPlot>
    <ChartLegend v-if="series.length > 1" class="justify-center" :items="series.map((label, s) => ({ label, tone: seriesTone(s) }))" />
  </ChartFrame>
</template>
