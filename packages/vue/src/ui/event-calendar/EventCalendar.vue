<script setup lang="ts">
import { ChevronLeftStrokeIcon, ChevronRightStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, shallowRef, useId } from "vue";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { addDays, dayKey, parseLocal, startOfWeek, THIN_SPACES } from "../data-utils";
import { IconButton } from "../icon-button";
import { useControlled } from "../input-utils";
import { ToggleGroup, ToggleGroupItem } from "../toggle-group";
import {
  byStart,
  type CalendarEvent,
  type CalendarView,
  type Labels,
  LABELS,
  monthDays,
  place,
  type Shared,
  weekTitle,
} from "./event-calendar";
import List from "./List.vue";
import Month from "./Month.vue";
import Week from "./Week.vue";

/** Events by month, by week with their hours, or as a list. Narrow places show the month as dots with the chosen day under it. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  events: CalendarEvent[];
  /** The day in view, as "2026-12-25". */
  defaultDate?: string;
  view?: CalendarView;
  defaultView?: CalendarView;
  /** Today, as "2026-12-25". Pass it when the page is rendered on a server, so both sides agree. */
  today?: string;
  onEventSelect?: (event: CalendarEvent) => void;
  /** Makes the days buttons, to add an event on that day. */
  onDaySelect?: (day: string) => void;
  weekStartsOn?: 0 | 1;
  /** The hours of the week view, such as `[7, 20]`. */
  hours?: [number, number];
  locale?: string;
  hour12?: boolean;
  labels?: Partial<Labels>;
}
const {
  class: className,
  events,
  defaultDate,
  view: viewProp,
  defaultView = "month",
  today: todayProp,
  onEventSelect,
  onDaySelect,
  weekStartsOn = 1,
  hours = [7, 20],
  locale = "en-US",
  hour12 = true,
  labels,
} = defineProps<Props>();
const emit = defineEmits<{
  "update:view": [view: CalendarView];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const id = useId();
const now = shallowRef(parseLocal(todayProp ?? dayKey(new Date())));
const date = shallowRef(defaultDate ? parseLocal(defaultDate) : now.value);
const view = useControlled(
  () => viewProp,
  defaultView,
  (next) => emit("update:view", next),
);
const all = computed(() => events.map(place).sort(byStart));

const write = (options: Intl.DateTimeFormatOptions) => (day: Date) =>
  new Intl.DateTimeFormat(locale, options).format(day).replace(THIN_SPACES, " ");
const time = computed(() => write({ hour: "numeric", minute: "2-digit", hour12 }));
const fullDay = computed(() => write({ weekday: "long", day: "numeric", month: "long", year: "numeric" }));
const weekday = computed(() => write({ weekday: "short" }));

const week = computed(() => startOfWeek(date.value, weekStartsOn));
const title = computed(() =>
  view.value === "week" ? weekTitle(week.value, locale) : write({ month: "long", year: "numeric" })(date.value),
);
const step = (by: number) => {
  if (view.value === "week") {
    date.value = addDays(date.value, by * 7);
    return;
  }
  // The 31st of a month before one with 30 days stays in the next month.
  const last = new Date(date.value.getFullYear(), date.value.getMonth() + by + 1, 0).getDate();
  date.value = new Date(date.value.getFullYear(), date.value.getMonth() + by, Math.min(date.value.getDate(), last));
};
const shared = computed<Shared>(() => ({
  all: all.value,
  date: date.value,
  now: now.value,
  setDate: (next) => (date.value = next),
  time: time.value,
  fullDay: fullDay.value,
  weekday: weekday.value,
  onEventSelect,
  onDaySelect,
  l: l.value,
}));
</script>

<template>
  <section
    data-slot="event-calendar"
    :aria-label="l.calendar"
    :class="cn('@container w-full overflow-hidden rounded-lg border border-line bg-bg text-left', className)"
  >
    <div class="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line p-3">
      <h3 :id="`${id}-title`" aria-live="polite" class="mr-auto pl-1 text-body font-semibold text-fg">{{ title }}</h3>
      <div class="flex items-center gap-1">
        <IconButton size="sm" :aria-label="`${l.previous}: ${view === 'week' ? l.week : l.month}`" @click="step(-1)">
          <ChevronLeftStrokeIcon aria-hidden="true" />
        </IconButton>
        <Button size="sm" variant="secondary" @click="date = now">{{ l.today }}</Button>
        <IconButton size="sm" :aria-label="`${l.next}: ${view === 'week' ? l.week : l.month}`" @click="step(1)">
          <ChevronRightStrokeIcon aria-hidden="true" />
        </IconButton>
      </div>
      <ToggleGroup
        type="single"
        size="sm"
        :aria-label="l.view"
        :model-value="view"
        @update:model-value="$event && (view = $event as CalendarView)"
      >
        <ToggleGroupItem v-for="item in ['month', 'week', 'list'] as const" :key="item" :value="item">{{ l[item] }}</ToggleGroupItem>
      </ToggleGroup>
    </div>
    <Month v-if="view === 'month'" :shared="shared" :title-id="`${id}-title`" :week-starts-on="weekStartsOn" />
    <Week v-else-if="view === 'week'" :shared="shared" :week="week" :hours="hours" :hour-label="write({ hour: 'numeric', hour12 })" />
    <List v-else :shared="shared" :days="monthDays(date)" />
  </section>
</template>
