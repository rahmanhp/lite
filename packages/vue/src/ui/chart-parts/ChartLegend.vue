<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import type { LegendItem } from "./chart-parts";

/** Names of the series; the table says the same, so it is hidden from screen readers. */

const { items, class: className } = defineProps<{
  items: LegendItem[];
  class?: HTMLAttributes["class"];
}>();
</script>

<template>
  <ul aria-hidden="true" :class="cn('flex flex-wrap gap-x-4 gap-y-1.5 text-caption text-fg-muted', className)">
    <li v-for="(item, i) in items" :key="i" class="flex min-w-0 items-center gap-1.5">
      <span :class="cn('size-2 shrink-0 rounded-sm bg-current', item.tone)"></span>
      <span class="min-w-0 flex-1">{{ item.label }}</span>
      <span v-if="item.value" class="pl-2 font-medium text-fg tabular-nums">{{ item.value }}</span>
    </li>
  </ul>
</template>
