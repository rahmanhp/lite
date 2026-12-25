<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { type ChartFormat, formatter, percent, seriesTone, STATUS_TONES } from "../chart-utils";
import { arc, type GaugeZone, HALF, R } from "./gauge-chart";

/** Gauge Chart: one value between its lowest and highest, with zones that say if it is good. */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "title"> {
  /** Says what the chart measures, such as "Visitors". */
  title: string;
  class?: HTMLAttributes["class"];
  /** How numbers are written: `Intl.NumberFormat` options or a function. */
  format?: ChartFormat;
  locale?: string;
  /** One line under the title, such as the period. */
  description?: string;
  value: number;
  min?: number;
  max?: number;
  /** Zones from low to high. The arc takes the color of the zone the value is in, and its label is written below. */
  zones?: GaugeZone[];
}
const { title, class: className, format, locale, description, value, min = 0, max = 100, zones = [] } = defineProps<Props>();

const write = computed(() => formatter(format, locale));
const place = (n: number) => Math.min(100, Math.max(0, percent(n, min, max)));
const zone = computed(() => zones.find((z) => value <= z.to) ?? zones.at(-1));
const length = computed(() => (place(value) / 100) * HALF);
</script>

<template>
  <figure
    data-slot="gauge-chart"
    :class="cn('flex w-full max-w-100 min-w-0 flex-col gap-4 rounded-lg border border-line bg-bg p-5 text-left', className)"
  >
    <figcaption class="flex flex-col gap-0.5">
      <span class="text-small font-semibold text-fg">{{ title }}</span>
      <span v-if="description || $slots.description" class="text-caption text-fg-muted">
        <slot name="description">{{ description }}</slot>
      </span>
    </figcaption>
    <div
      role="meter"
      :aria-label="title"
      :aria-valuenow="value"
      :aria-valuemin="min"
      :aria-valuemax="max"
      :aria-valuetext="[write(value), zone?.label].filter(Boolean).join(', ')"
      class="mx-auto flex w-full max-w-55 flex-col gap-1"
    >
      <div aria-hidden="true" class="relative">
        <svg viewBox="0 0 100 54" :class="cn('w-full', zone ? STATUS_TONES[zone.tone] : seriesTone(0))">
          <path :d="arc" class="fill-none stroke-muted" :stroke-width="8" stroke-linecap="round"></path>
          <path
            v-if="length > 0"
            :d="arc"
            class="fill-none stroke-current"
            :stroke-width="8"
            stroke-linecap="round"
            :stroke-dasharray="`${length} ${HALF * 2}`"
          ></path>
          <line
            v-for="z in zones.slice(0, -1)"
            :key="z.to"
            :x1="
              ((radius: number) => [
                50 - radius * Math.cos((place(z.to) / 100) * Math.PI),
                50 - radius * Math.sin((place(z.to) / 100) * Math.PI),
              ])(R - 4)[0]
            "
            :y1="
              ((radius: number) => [
                50 - radius * Math.cos((place(z.to) / 100) * Math.PI),
                50 - radius * Math.sin((place(z.to) / 100) * Math.PI),
              ])(R - 4)[1]
            "
            :x2="
              ((radius: number) => [
                50 - radius * Math.cos((place(z.to) / 100) * Math.PI),
                50 - radius * Math.sin((place(z.to) / 100) * Math.PI),
              ])(R + 4)[0]
            "
            :y2="
              ((radius: number) => [
                50 - radius * Math.cos((place(z.to) / 100) * Math.PI),
                50 - radius * Math.sin((place(z.to) / 100) * Math.PI),
              ])(R + 4)[1]
            "
            class="stroke-bg"
            :stroke-width="1.25"
          ></line>
        </svg>
        <span class="absolute inset-x-0 bottom-0 flex flex-col items-center">
          <span class="text-h2 text-fg">{{ write(value) }}</span>
        </span>
      </div>
      <div aria-hidden="true" class="flex items-center justify-between text-caption text-fg-muted tabular-nums">
        <span>{{ write(min) }}</span>
        <span v-if="zone" class="flex items-center gap-1.5 font-medium text-fg">
          <span :class="cn('size-2 rounded-full bg-current', STATUS_TONES[zone.tone])"></span>
          {{ zone.label }}
        </span>
        <span>{{ write(max) }}</span>
      </div>
    </div>
  </figure>
</template>
