<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { BAR, type ChartDatum, GRID, H, W } from "./chart";

/**
 * Figma `Web / Chart`: an r12 `bg` card with a title, 140px plot on 4 `line` grid rules, `primary` bars or a 2px
 * `link` line, and a legend. The SVG is decorative; a visually hidden table carries the numbers.
 */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "title"> {
  class?: HTMLAttributes["class"];
  type?: "bar" | "line";
  title: string;
  /** The series name shown in the legend, such as "This year". */
  series: string;
  data: ChartDatum[];
  /** Formats values for the data table read by screen readers. */
  format?: (value: number) => string;
}
const { class: className, type = "bar", title, series, data, format = String } = defineProps<Props>();

const max = computed(() => Math.max(...data.map((d) => d.value), 1));
const step = computed(() => W / Math.max(data.length, 1));
const y = (value: number) => H - (value / max.value) * (H - 8);
const x = (i: number) => step.value * i + step.value / 2;
</script>

<template>
  <figure data-slot="chart" :class="cn('flex w-full max-w-100 flex-col gap-3 rounded-lg border border-line bg-bg p-5', className)">
    <figcaption class="text-small font-semibold text-fg">{{ title }}</figcaption>
    <svg :viewBox="`0 0 ${W} ${H}`" class="h-35 w-full overflow-visible" preserveAspectRatio="none" aria-hidden="true">
      <line
        v-for="i in GRID"
        :key="i"
        :x1="0"
        :x2="W"
        :y1="(H / 3) * i"
        :y2="(H / 3) * i"
        class="stroke-line"
        :stroke-width="1"
        vector-effect="non-scaling-stroke"
      ></line>
      <template v-if="type === 'bar'">
        <rect
          v-for="(d, i) in data"
          :key="d.label"
          :x="x(i) - BAR / 2"
          :y="y(d.value)"
          :width="BAR"
          :height="H - y(d.value)"
          class="fill-primary"
        ></rect>
      </template>
      <polyline
        v-else
        :points="data.map((d, i) => `${x(i)},${y(d.value)}`).join(' ')"
        fill="none"
        class="stroke-link"
        :stroke-width="2"
        stroke-linejoin="round"
        stroke-linecap="round"
        vector-effect="non-scaling-stroke"
      ></polyline>
    </svg>
    <div aria-hidden="true" class="flex items-center gap-1.5 text-caption text-fg-muted">
      <span :class="cn('size-2 rounded-sm', type === 'bar' ? 'bg-primary' : 'bg-link')"></span>
      {{ series }}
    </div>
    <table class="sr-only">
      <caption>
        {{
          `${title}, ${series}`
        }}
      </caption>
      <tbody>
        <tr v-for="d in data" :key="d.label">
          <th scope="row">{{ d.label }}</th>
          <td>{{ format(d.value) }}</td>
        </tr>
      </tbody>
    </table>
  </figure>
</template>
