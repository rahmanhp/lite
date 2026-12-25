<script setup lang="ts">
import { computed } from "vue";
import { cn } from "@/lib/cn";
import { ChartFrame, chartLabels, type ChartLabels, ChartLegend, ChartPlot } from "../chart-parts";
import { type ChartFormat, dim, formatter, polar, seriesTone, sum } from "../chart-utils";
import { C, type ChartItem, GAP, R } from "./donut-chart";

/** Donut Chart: the parts of one whole, with the total in the middle and every part named beside it. */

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
  /** Up to five parts; combine the rest into "Other". */
  data: ChartItem[];
  /** The words under the total in the middle. */
  centerLabel?: string;
}
const { title, description, format, locale, labels, data, centerLabel } = defineProps<Props>();

const words = computed(() => chartLabels(labels));
const write = computed(() => formatter(format, locale));
const share = computed(() => formatter({ style: "percent" }, locale));
const total = computed(() => sum(data.map((d) => d.value)));
const parts = computed(() =>
  data.map((d, i) => ({
    ...d,
    share: total.value ? d.value / total.value : 0,
    start: total.value ? sum(data.slice(0, i).map((p) => p.value)) / total.value : 0,
  })),
);

const points = computed(() =>
  parts.value.map((part) => ({
    ...polar(50, R, part.start + part.share / 2),
    label: part.label,
    rows: [{ value: write.value(part.value), label: share.value(part.share) }],
  })),
);
</script>

<template>
  <ChartFrame
    data-slot="donut-chart"
    :table="{
      columns: [words.name, words.value, '%'],
      rows: parts.map((part) => ({ label: part.label, cells: [write(part.value), share(part.share)] })),
    }"
    :title="title"
    :description="description"
  >
    <div class="flex flex-wrap items-center gap-x-6 gap-y-4">
      <ChartPlot :title="title" :hint="words.hint" :points="points" class="mx-auto size-40 shrink-0 rounded-full">
        <template #default="{ active }">
          <svg viewBox="0 0 100 100" class="size-full -rotate-90">
            <circle
              v-for="(part, i) in parts"
              :key="i"
              :data-point="i"
              :cx="50"
              :cy="50"
              :r="R"
              :class="cn('fill-none stroke-current transition-opacity [pointer-events:stroke]', seriesTone(i), dim(active, i))"
              :stroke-width="12"
              :stroke-dasharray="`${Math.max(0, part.share * C - (part.share < 1 ? GAP : 0))} ${C}`"
              :stroke-dashoffset="-part.start * C"
            ></circle>
          </svg>
          <span class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span class="text-h3 text-fg">{{ write(total) }}</span>
            <span class="text-caption text-fg-muted">{{ centerLabel ?? words.total }}</span>
          </span>
        </template>
      </ChartPlot>
      <ChartLegend
        class="min-w-32 flex-1 flex-col flex-nowrap"
        :items="parts.map((part, i) => ({ label: part.label, tone: seriesTone(i), value: share(part.share) }))"
      />
    </div>
  </ChartFrame>
</template>
