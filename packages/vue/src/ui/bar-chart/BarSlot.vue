<script setup lang="ts">
import { computed } from "vue";
import { cn } from "@/lib/cn";
import { percent, seriesTone } from "../chart-utils";

/** One column of bars, at most 24px wide. Only the end away from zero is round, and parts of a stack keep a 2px gap. */

const {
  bars,
  first = 0,
  min,
  max,
} = defineProps<{
  bars: (readonly [number, number])[];
  first?: number;
  min: number;
  max: number;
}>();

const top = computed(() => Math.max(...bars.map((bar) => bar[1])));
const bottom = computed(() => Math.min(...bars.map((bar) => bar[1])));
</script>

<template>
  <div class="relative h-full max-w-6 min-w-0 flex-1">
    <template v-for="([from, to], i) in bars" :key="i">
      <span
        v-if="from !== to"
        data-slot="bar"
        :class="
          cn(
            'absolute inset-x-0 bg-current',
            seriesTone(first + i),
            to > 0 && to === top && 'rounded-t-sm',
            to < 0 && to === bottom && 'rounded-b-sm',
          )
        "
        :style="{
          bottom: `${percent(Math.min(from, to), min, max)}%`,
          height:
            from === 0
              ? `${Math.abs(percent(to, min, max) - percent(from, min, max))}%`
              : `calc(${Math.abs(percent(to, min, max) - percent(from, min, max))}% - 2px)`,
          marginBottom: from > 0 ? '2px' : undefined,
        }"
      ></span>
    </template>
  </div>
</template>
