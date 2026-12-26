<script setup lang="ts">
import { computed } from "vue";
import { cn } from "@/lib/cn";
import { percent } from "../chart-utils";

/** Hairlines at the ticks; the one at zero is stronger. */

const { ticks } = defineProps<{
  ticks: number[];
}>();

const min = computed(() => ticks[0] ?? 0);
const max = computed(() => ticks[ticks.length - 1] ?? 0);
</script>

<template>
  <div
    v-for="tick in ticks"
    :key="tick"
    :class="cn('absolute inset-x-0 h-px', tick === 0 ? 'bg-line-strong' : 'bg-line')"
    :style="{ bottom: `${percent(tick, min, max)}%` }"
  ></div>
</template>
