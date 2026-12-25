<script setup lang="ts">
import { computed, useTemplateRef, watch } from "vue";
import { cn } from "@/lib/cn";
import { addDays, dayKey, daysBetween } from "../data-utils";
import { isOn, lanes, type Placed, ROW, type Shared, when } from "./event-calendar";
import EventChip from "./EventChip.vue";

const { shared, week, hours, hourLabel } = defineProps<{
  shared: Shared;
  week: Date;
  hours: [number, number];
  hourLabel: (date: Date) => string;
}>();

const open = computed(() => hours[0]);
const close = computed(() => hours[1]);
const box = useTemplateRef<HTMLDivElement>("box");
const days = computed(() => Array.from({ length: 7 }, (_, i) => addDays(week, i)));
const isLong = (event: Placed) => event.whole || daysBetween(event.from, event.to) > 0;
const long = computed(() => shared.all.filter((event) => isLong(event) && days.value.some((day) => isOn(event, day))));
const height = computed(() => (close.value - open.value) * ROW);
const at = (date: Date) => Math.min(height.value, Math.max(0, (date.getHours() + date.getMinutes() / 60 - open.value) * ROW));
// On a narrow width the week scrolls: start at the chosen day.
watch(
  () => week.getTime(),
  () => {
    const el = box.value;
    const day = el?.querySelector<HTMLElement>("[data-chosen]");
    if (el && day) el.scrollLeft = day.offsetLeft - 48;
  },
  { flush: "post", immediate: true },
);
</script>

<template>
  <div ref="box" role="region" :aria-label="shared.l.week" :tabindex="0" class="relative max-h-130 overflow-auto -outline-offset-2">
    <div class="grid min-w-160 grid-cols-[3rem_repeat(7,minmax(0,1fr))]">
      <div class="sticky top-0 left-0 z-30 border-b border-line bg-bg"></div>
      <div
        v-for="day in days"
        :key="dayKey(day)"
        :data-chosen="dayKey(day) === dayKey(shared.date) ? '' : undefined"
        class="sticky top-0 z-20 flex min-h-12 flex-col gap-1 border-b border-l border-line bg-bg p-1"
      >
        <h4 class="flex items-center justify-center gap-1.5 py-1 text-caption font-medium text-fg-muted">
          <span class="sr-only">{{ shared.fullDay(day) }}</span>
          <span aria-hidden="true">{{ shared.weekday(day) }}</span>
          <span
            aria-hidden="true"
            :class="
              cn(
                'inline-flex size-6 items-center justify-center rounded-full tabular-nums',
                dayKey(day) === dayKey(shared.now) ? 'bg-primary font-semibold text-primary-fg' : 'text-fg',
              )
            "
          >
            {{ day.getDate() }}
          </span>
        </h4>
        <EventChip
          v-for="event in long.filter((event) => isOn(event, day))"
          :key="event.id"
          :event="event"
          :shared="shared"
          class="flex h-5 w-full items-center px-1.5"
        />
      </div>
      <div aria-hidden="true" class="sticky left-0 z-10 bg-bg" :style="{ height: `${height}px` }">
        <span
          v-for="(_, i) in close - open - 1"
          :key="i"
          class="absolute right-1.5 -translate-y-1/2 text-caption-sm text-fg-muted tabular-nums"
          :style="{ top: `${(i + 1) * ROW}px` }"
        >
          {{ hourLabel(new Date(2026, 0, 1, open + i + 1)) }}
        </span>
      </div>
      <div
        v-for="day in days"
        :key="dayKey(day)"
        class="relative border-l border-line"
        :style="{
          height: `${height}px`,
          backgroundImage: 'linear-gradient(to bottom, var(--color-line) 1px, transparent 1px)',
          backgroundSize: `100% ${ROW}px`,
          backgroundPosition: '0 -1px',
        }"
      >
        <EventChip
          v-for="{ event, lane, of: lanesOf } in lanes(
            shared.all.filter((event) => !isLong(event) && isOn(event, day) && at(event.to) > at(event.from)),
          )"
          :key="event.id"
          :event="event"
          :shared="shared"
          class="absolute flex flex-col overflow-hidden border border-bg px-1.5 py-0.5"
          :style="{
            top: `${at(event.from)}px`,
            height: `${Math.max(22, at(event.to) - at(event.from))}px`,
            left: `${(lane / lanesOf) * 100}%`,
            width: `${100 / lanesOf}%`,
          }"
        >
          <span class="truncate font-medium">{{ event.title }}</span>
          <span v-if="at(event.to) - at(event.from) >= 40" aria-hidden="true" class="truncate">{{ shared.time(event.from) }}</span>
          <span class="sr-only">, {{ when(event, shared) }}</span>
        </EventChip>
      </div>
    </div>
  </div>
</template>
