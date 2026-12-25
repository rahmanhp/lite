<script setup lang="ts">
import { computed } from "vue";
import { cn } from "@/lib/cn";
import { ChartFrame, chartLabels, type ChartLabels, ChartLegend, ChartPlot } from "../chart-parts";
import { type ChartFormat, dim, formatter, polar, seriesTone } from "../chart-utils";
import type { ChartItem } from "../donut-chart";
import { OUTER, STEP, WIDTH } from "./radial-chart";

/** Radial Chart: a few values against the same whole, each as its own ring. */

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
  /** Up to four rings, the first one outside. */
  data: ChartItem[];
  /** The value of a full ring. */
  max?: number;
}
const { title, description, format, locale, labels, data, max = 100 } = defineProps<Props>();

const words = computed(() => chartLabels(labels));
const write = computed(() => formatter(format, locale));
const rings = computed(() => data.map((d, i) => ({ ...d, radius: OUTER - i * STEP, share: Math.min(1, Math.max(0, d.value / max)) })));
</script>

<template>
  <ChartFrame
    data-slot="radial-chart"
    :table="{ columns: [words.name, words.value], rows: data.map((d) => ({ label: d.label, cells: [write(d.value)] })) }"
    :title="title"
    :description="description"
  >
    <div class="flex flex-wrap items-center gap-x-6 gap-y-4">
      <ChartPlot
        :title="title"
        :hint="words.hint"
        :points="rings.map((ring) => ({ ...polar(50, ring.radius, ring.share), label: ring.label, rows: [{ value: write(ring.value) }] }))"
        class="mx-auto size-40 shrink-0 rounded-full"
      >
        <template #default="{ active }">
          <svg viewBox="0 0 100 100" class="size-full -rotate-90">
            <g
              v-for="(ring, i) in rings"
              :key="i"
              :data-point="i"
              :stroke-width="WIDTH"
              :class="cn('transition-opacity [pointer-events:stroke]', seriesTone(i), dim(active, i))"
            >
              <circle :cx="50" :cy="50" :r="ring.radius" class="fill-none stroke-current opacity-15"></circle>
              <circle
                v-if="ring.share > 0"
                :cx="50"
                :cy="50"
                :r="ring.radius"
                class="fill-none stroke-current"
                stroke-linecap="round"
                :stroke-dasharray="
                  ring.share === 1 ? undefined : `${ring.share * (2 * Math.PI * ring.radius)} ${2 * Math.PI * ring.radius}`
                "
              ></circle>
            </g>
          </svg>
        </template>
      </ChartPlot>
      <ChartLegend
        class="min-w-32 flex-1 flex-col flex-nowrap"
        :items="data.map((d, i) => ({ label: d.label, tone: seriesTone(i), value: write(d.value) }))"
      />
    </div>
  </ChartFrame>
</template>
