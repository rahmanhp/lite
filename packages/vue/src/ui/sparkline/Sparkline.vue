<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { percent, seriesTone, STATUS_TONES, type StatusTone } from "../chart-utils";

/** Sparkline: a word-sized trend without axes, for a table row, a stat card or a sentence. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  ariaLabel?: string;
  data: number[];
  type?: "line" | "area" | "bar";
  /** `success` or `danger` only when the trend itself is good or bad. */
  tone?: "primary" | "muted" | StatusTone;
}
const { class: className, ariaLabel: label, data, type = "line", tone = "primary" } = defineProps<Props>();

const low = computed(() => (type === "line" ? Math.min(...data) : Math.min(0, ...data)));
const high = computed(() => Math.max(...data));
const y = (value: number) => (high.value === low.value ? 50 : 100 - percent(value, low.value, high.value));
const x = (i: number) => (data.length > 1 ? (i / (data.length - 1)) * 100 : 50);
const line = computed(() => data.map((value, i) => `${x(i)},${y(value)}`).join(" "));
const color = computed(() => (tone === "primary" ? seriesTone(0) : tone === "muted" ? "text-fg-subtle" : STATUS_TONES[tone]));
</script>

<template>
  <span
    data-slot="sparkline"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : true"
    :class="cn('relative inline-block h-6 w-20 align-middle', color, className)"
  >
    <span v-if="type === 'bar'" class="absolute inset-0 flex items-end gap-0.5">
      <span
        v-for="(value, i) in data"
        :key="i"
        :class="cn('min-w-0 flex-1 rounded-t-sm bg-current', i < data.length - 1 && 'opacity-40')"
        :style="{ height: `${Math.max(4, percent(value, low, high))}%` }"
      ></span>
    </span>
    <span v-else class="absolute inset-1">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="absolute inset-0 size-full overflow-visible">
        <polygon v-if="type === 'area'" :points="`${line} 100,100 0,100`" class="fill-current opacity-10"></polygon>
        <polyline
          :points="line"
          class="fill-none stroke-current"
          :stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          vector-effect="non-scaling-stroke"
        ></polyline>
      </svg>
      <span
        v-if="data.length > 0"
        class="absolute size-1.5 -translate-1/2 rounded-full bg-current"
        :style="{ left: `${x(data.length - 1)}%`, top: `${y(data[data.length - 1]!)}%` }"
      ></span>
    </span>
  </span>
</template>
