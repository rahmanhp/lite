<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import type { ChartTableData } from "./chart-parts";

/** The card: title, plot, legend and the table with every number. */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "title"> {
  /** Says what the chart measures, such as "Visitors". */
  title: string;
  class?: HTMLAttributes["class"];
  /** One line under the title, such as the period. */
  description?: string;
  /** Shows the table with the numbers under the chart. Screen readers always get it. */
  showTable?: boolean;
  table: ChartTableData;
}
const { title, class: className, description, showTable, table } = defineProps<Props>();
</script>

<template>
  <figure :class="cn('relative flex w-full max-w-100 min-w-0 flex-col gap-4 rounded-lg border border-line bg-bg p-5 text-left', className)">
    <figcaption class="flex flex-col gap-0.5">
      <span class="text-small font-semibold text-fg">{{ title }}</span>
      <span v-if="description || $slots.description" class="text-caption text-fg-muted">
        <slot name="description">{{ description }}</slot>
      </span>
    </figcaption>
    <slot />
    <div :class="showTable ? 'overflow-x-auto' : 'sr-only'">
      <table class="w-full text-caption text-fg-muted">
        <caption class="sr-only">
          {{
            title
          }}
        </caption>
        <thead>
          <tr class="border-b border-line">
            <th
              v-for="(column, i) in table.columns"
              :key="i"
              scope="col"
              :class="cn('py-1.5 font-medium', i === 0 ? 'pr-3 text-left' : 'pl-3 text-right')"
            >
              {{ column }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, i) in table.rows" :key="i" class="border-b border-line last:border-0">
            <th scope="row" class="py-1.5 pr-3 text-left font-regular text-fg">{{ row.label }}</th>
            <td v-for="(cell, j) in row.cells" :key="j" class="py-1.5 pl-3 text-right tabular-nums">{{ cell }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </figure>
</template>
