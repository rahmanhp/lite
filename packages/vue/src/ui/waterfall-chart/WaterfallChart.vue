<script setup lang="ts">
import { computed } from "vue";
import { cn } from "@/lib/cn";
import { ChartAxes, ChartBand, ChartFrame, ChartGrid, chartLabels, type ChartLabels, ChartLegend, ChartPlot } from "../chart-parts";
import { axisFormatter, type ChartFormat, formatter, niceTicks, percent, seriesTone, STATUS_TONES } from "../chart-utils";
import { LABELS, type Step, type WaterfallStep } from "./waterfall-chart";

/** Waterfall Chart: how a number got from its start to its end, one gain or loss at a time. */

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
  data: WaterfallStep[];
  /** Height of the plot in pixels. */
  height?: number;
  labels?: Partial<ChartLabels & typeof LABELS>;
}
const { title, description, format, locale, data, height = 200, labels } = defineProps<Props>();

const words = computed(() => ({ ...LABELS, ...chartLabels(labels), ...labels }));
const write = computed(() => formatter(format, locale));
const change = (value: number) => (value > 0 ? `+${write.value(value)}` : write.value(value));

const steps = computed(() =>
  data.reduce<Step[]>((done, d) => {
    const before = done.at(-1)?.to ?? 0;
    const from = d.total ? 0 : before;
    const to = d.total ? (d.value ?? before) : before + (d.value ?? 0);
    const up = to >= from;
    const tone = d.total ? seriesTone(0) : up ? STATUS_TONES.success : STATUS_TONES.danger;
    return [...done, { label: d.label, total: !!d.total, from, to, up, tone }];
  }, []),
);
const all = computed(() => steps.value.flatMap((step) => [step.from, step.to]));
const ticks = computed(() => niceTicks(Math.min(0, ...all.value), Math.max(0, ...all.value)));
const minMax = computed(() => [ticks.value[0], ticks.value[ticks.value.length - 1]]);
const at = (value: number) => percent(value, minMax.value[0]!, minMax.value[1]!);
const text = (step: Step) => (step.total ? write.value(step.to) : change(step.to - step.from));

const points = computed(() =>
  steps.value.map((step, i) => ({
    x: ((i + 0.5) / steps.value.length) * 100,
    y: 100 - at(Math.max(step.from, step.to)),
    label: step.label,
    rows: [{ value: text(step), tone: step.tone }, ...(step.total ? [] : [{ value: write.value(step.to), label: words.value.balance }])],
  })),
);
</script>

<template>
  <ChartFrame
    data-slot="waterfall-chart"
    :table="{
      columns: [words.name, words.value, words.balance],
      rows: steps.map((step) => ({ label: step.label, cells: [text(step), write(step.to)] })),
    }"
    :title="title"
    :description="description"
  >
    <ChartAxes
      :ticks="ticks"
      :tick-format="axisFormatter(format, locale, minMax[1])"
      :height="height"
      :across="steps.map((step, i) => ({ at: points[i]!.x, text: step.label }))"
    >
      <ChartPlot :title="title" :hint="words.hint" :points="points" track="x" class="h-full">
        <template #default="{ active }">
          <ChartBand :index="active" :count="steps.length" />
          <ChartGrid :ticks="ticks" />
          <div
            v-for="(step, i) in steps"
            :key="i"
            class="absolute inset-y-0 flex justify-center"
            :style="{ left: `${(i / steps.length) * 100}%`, width: `${100 / steps.length}%` }"
          >
            <span
              v-if="i < steps.length - 1"
              class="absolute left-1/2 h-px w-full bg-fg-subtle"
              :style="{ bottom: `${at(step.to)}%` }"
            ></span>
            <span
              data-slot="bar"
              :class="cn('absolute w-3/5 max-w-6 bg-current', step.tone, step.up ? 'rounded-t-sm' : 'rounded-b-sm')"
              :style="{ bottom: `${at(Math.min(step.from, step.to))}%`, height: `max(2px, ${Math.abs(at(step.to) - at(step.from))}%)` }"
            ></span>
          </div>
        </template>
      </ChartPlot>
    </ChartAxes>
    <ChartLegend
      :items="[
        { label: words.total, tone: seriesTone(0) },
        { label: words.up, tone: STATUS_TONES.success },
        { label: words.down, tone: STATUS_TONES.danger },
      ]"
    />
  </ChartFrame>
</template>
