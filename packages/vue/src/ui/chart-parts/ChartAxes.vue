<script setup lang="ts">
import { computed } from "vue";
import { cn } from "@/lib/cn";
import { type AxisLabel, MAX_ACROSS, THIN } from "./chart-parts";

/** Numbers on the left and labels underneath. Long rows of labels show every second, third… one. */

const {
  ticks,
  tickFormat,
  across,
  height,
  thin = false,
} = defineProps<{
  /** Ticks of the vertical axis, lowest first and evenly spaced. */
  ticks: number[];
  tickFormat: (value: number) => string;
  /** Labels under the plot, placed in percent. */
  across: AxisLabel[];
  /** Height of the plot in pixels. */
  height: number;
  /** Leaves out every other label where they do not fit. For points in time, not for names. */
  thin?: boolean;
}>();

const every = computed(() => Math.ceil(across.length / MAX_ACROSS));
const room = computed(() => (100 / Math.max(across.length, 1)) * every.value);
const shown = computed(() => across.filter((_, i) => i % every.value === 0));
const longest = computed(() => Math.max(0, ...shown.value.map((label) => label.text.length)));
const hideGrow = computed(() => THIN.find(({ upTo }) => !thin || shown.value.length * (longest.value * 6.2 + 10) <= upTo) ?? THIN[0]!);
</script>

<template>
  <div class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 pt-1.5 text-caption text-fg-muted">
    <div aria-hidden="true" class="flex flex-col-reverse justify-between text-right tabular-nums" :style="{ height: `${height}px` }">
      <span v-for="tick in ticks" :key="tick" class="flex h-0 items-center justify-end">{{ tickFormat(tick) }}</span>
    </div>
    <div class="relative" :style="{ height: `${height}px` }">
      <slot />
    </div>
    <div aria-hidden="true" class="relative col-start-2 h-4 @container">
      <span
        v-for="(label, i) in shown"
        :key="i"
        :class="cn('absolute max-w-(--room) truncate text-center', i % 2 === 1 ? hideGrow.hide : hideGrow.grow)"
        :style="{ '--room': `${room}%`, left: `${label.at}%`, translate: label.at < 3 ? undefined : label.at > 97 ? '-100%' : '-50%' }"
      >
        {{ label.text }}
      </span>
    </div>
  </div>
</template>
