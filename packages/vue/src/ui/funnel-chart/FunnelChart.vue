<script setup lang="ts">
import { computed } from "vue";
import { cn } from "@/lib/cn";
import { ChartFrame, chartLabels, type ChartLabels, ChartPlot } from "../chart-parts";
import { type ChartFormat, dim, formatter, seriesTone } from "../chart-utils";
import type { ChartItem } from "../donut-chart";
import { LABELS } from "./funnel-chart";

/** Funnel Chart: how many people are left at every step, and where most of them stop. */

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
  /** The steps in order, the largest first. */
  data: ChartItem[];
  labels?: Partial<ChartLabels & typeof LABELS>;
}
const { title, description, format, locale, data, labels } = defineProps<Props>();

const words = computed(() => ({ ...LABELS, ...chartLabels(labels), ...labels }));
const write = computed(() => formatter(format, locale));
const share = computed(() => formatter({ style: "percent" }, locale));
const first = computed(() => data[0]?.value || 1);
const steps = computed(() =>
  data.map((d, i) => ({
    ...d,
    width: (d.value / first.value) * 100,
    next: ((data[i + 1]?.value ?? d.value) / first.value) * 100,
    ofFirst: share.value(d.value / first.value),
    ofPrevious: i > 0 && data[i - 1]!.value > 0 ? share.value(d.value / data[i - 1]!.value) : "–",
  })),
);
</script>

<template>
  <ChartFrame
    data-slot="funnel-chart"
    :table="{
      columns: [words.name, words.value, `% ${words.ofFirst}`, `% ${words.ofPrevious}`],
      rows: steps.map((step) => ({ label: step.label, cells: [write(step.value), step.ofFirst, step.ofPrevious] })),
    }"
    :title="title"
    :description="description"
  >
    <ChartPlot
      :title="title"
      :hint="words.hint"
      track="y"
      class="flex flex-col gap-0.5"
      :points="
        steps.map((step, i) => ({
          x: 50,
          y: ((i + 0.5) / steps.length) * 100,
          label: step.label,
          rows: [
            { value: write(step.value) },
            { value: step.ofFirst, label: words.ofFirst },
            ...(i > 0 ? [{ value: step.ofPrevious, label: words.ofPrevious }] : []),
          ],
        }))
      "
    >
      <template #default="{ active }">
        <div
          v-for="(step, i) in steps"
          :key="i"
          :data-point="i"
          :class="
            cn(
              'grid h-11 grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)] items-center gap-2 text-caption transition-opacity',
              dim(active, i),
            )
          "
        >
          <span class="text-fg-muted">{{ step.label }}</span>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" :class="cn('size-full', seriesTone(0))">
            <polygon
              :points="`${50 - step.width / 2},0 ${50 + step.width / 2},0 ${50 + step.next / 2},100 ${50 - step.next / 2},100`"
              class="fill-current"
            ></polygon>
          </svg>
          <span class="text-right">
            <span class="font-semibold text-fg tabular-nums">{{ write(step.value) }}</span>
            <span class="block text-fg-muted tabular-nums">{{ step.ofFirst }}</span>
          </span>
        </div>
      </template>
    </ChartPlot>
  </ChartFrame>
</template>
