<script setup lang="ts" generic="Mode extends 'single' | 'range' = 'single'">
import { ChevronDownStrokeIcon, ChevronLeftStrokeIcon, ChevronRightStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, nextTick, ref, shallowRef, useTemplateRef, watch } from "vue";
import { cn } from "@/lib/cn";
import {
  addMonths,
  addToRange,
  type DateRange,
  type DayMatcher,
  isoOf,
  isSame,
  isSameMonth,
  LABELS,
  matches,
  moveTo,
  startOfDay,
  startOfMonth,
  STYLES,
  weeksOf,
} from "./calendar";

/**
 * Figma `Web / Date Picker` calendar: 36px days, `primary` for the chosen day and range ends, `primary-subtle`
 * between them, muted days outside the month. `captionLayout="dropdown"` is the `Caption=Dropdown` variant: month and
 * year dropdowns (native selects under a ghost label, so keyboard and screen readers get the platform picker).
 */

type Value = Mode extends "range" ? DateRange : Date;
const {
  mode = "single",
  modelValue = undefined,
  defaultValue = undefined,
  required = false,
  defaultMonth,
  startMonth,
  endMonth,
  captionLayout = "label",
  showOutsideDays = true,
  disabled = undefined,
  today,
  weekStartsOn = 0,
  locale = "en-US",
  labels,
  class: className,
} = defineProps<{
  /** One day, or two days and all between them. */
  mode?: Mode;
  modelValue?: Value;
  defaultValue?: Value;
  /** Keeps a choice: pressing the chosen day again does not clear it. */
  required?: boolean;
  /** The month it opens on. The chosen day's month, or this one, by default. */
  defaultMonth?: Date;
  /** The first and the last month people can go to. */
  startMonth?: Date;
  endMonth?: Date;
  /** The name of the month, or dropdowns for the month and the year. */
  captionLayout?: "label" | "dropdown";
  showOutsideDays?: boolean;
  /** Days people can't choose, such as `[{ before: today }, { dayOfWeek: [0, 6] }]`. */
  disabled?: DayMatcher | DayMatcher[];
  today?: Date;
  /** 0 is Sunday, 1 is Monday. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Language of the months and days. */
  locale?: string;
  labels?: Partial<typeof LABELS>;
  class?: HTMLAttributes["class"];
}>();
const emit = defineEmits<{
  "update:modelValue": [value: Value | undefined];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const inner = shallowRef<Date | DateRange | undefined>(defaultValue);
watch(
  () => modelValue,
  (next) => (inner.value = next),
  { immediate: modelValue !== undefined },
);
const chosen = computed<DateRange>(() => {
  const value = inner.value;
  return value instanceof Date ? { from: value, to: value } : { from: value?.from, to: value?.to ?? value?.from };
});
const now = computed(() => startOfDay(today ?? new Date()));

const month = shallowRef(startOfMonth(defaultMonth ?? chosen.value.from ?? now.value));
const range = computed(() => {
  const year = now.value.getFullYear();
  const dropdown = captionLayout === "dropdown";
  return {
    first: startMonth ? startOfMonth(startMonth) : dropdown ? new Date(year - 100, 0) : undefined,
    last: endMonth ? startOfMonth(endMonth) : dropdown ? new Date(year, 11) : undefined,
  };
});
const canGo = (to: Date) => !(range.value.first && to < range.value.first) && !(range.value.last && to > range.value.last);
const go = (to: Date) => {
  const { first, last } = range.value;
  month.value = first && to < first ? first : last && to > last ? last : startOfMonth(to);
};

const text = computed(() => ({
  month: new Intl.DateTimeFormat(locale, { month: "long" }),
  title: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }),
  short: new Intl.DateTimeFormat(locale, { weekday: "short" }),
  weekday: new Intl.DateTimeFormat(locale, { weekday: "long" }),
}));
const title = computed(() => text.value.title.format(month.value));
const weeks = computed(() => weeksOf(month.value, weekStartsOn));
const months = computed(() =>
  Array.from({ length: 12 }, (_, i) => new Date(month.value.getFullYear(), i)).map((date) => ({
    value: date.getMonth(),
    name: text.value.month.format(date),
    off: !canGo(date),
  })),
);
const years = computed(() => {
  const first = (range.value.first ?? month.value).getFullYear();
  const last = (range.value.last ?? month.value).getFullYear();
  return Array.from({ length: last - first + 1 }, (_, i) => first + i);
});

/** What a day is, for its look and its name. */
const look = (day: Date) => {
  const { from, to } = chosen.value;
  const outside = !isSameMonth(day, month.value);
  const selected = from !== undefined && to !== undefined && day >= startOfDay(from) && day <= startOfDay(to);
  const start = mode === "range" && isSame(day, from);
  const end = mode === "range" && isSame(day, to);
  return {
    outside,
    selected,
    start,
    end,
    middle: mode === "range" && selected && !start && !end,
    today: isSame(day, now.value),
    off: matches(day, disabled),
    hidden: outside && !showOutsideDays,
  };
};
const cells = computed(() => weeks.value.map((week) => week.map((day) => ({ day, iso: isoOf(day), ...look(day) }))));
type Cell = (typeof cells.value)[number][number];
/** The visible day number comes first, so the name matches what is shown (WCAG 2.5.3). */
const nameOf = ({ day, today, selected }: Cell) =>
  `${day.getDate()} ${text.value.month.format(day)} ${day.getFullYear()}, ${text.value.weekday.format(day)}${today ? `, ${l.value.today}` : ""}${selected ? `, ${l.value.selected}` : ""}`;

// One day takes the Tab key: the one the keys went to, else the chosen one, today, or the first that can be chosen.
const wanted = ref<string>();
const target = computed(() => {
  const open = cells.value.flat().filter((cell) => !cell.off && !cell.hidden);
  const inside = open.filter((cell) => !cell.outside);
  return (
    open.find((cell) => cell.iso === wanted.value) ??
    inside.find((cell) => cell.selected) ??
    inside.find((cell) => cell.today) ??
    inside[0]
  )?.iso;
});

const pick = (day: Date) => {
  wanted.value = isoOf(day);
  let next: Date | DateRange | undefined;
  if (mode === "range") next = addToRange(day, inner.value as DateRange | undefined, required);
  else next = !required && isSame(day, inner.value as Date | undefined) ? undefined : day;
  if (modelValue === undefined) inner.value = next;
  emit("update:modelValue", next as Value | undefined);
};

const root = useTemplateRef<HTMLDivElement>("root");
const onKeyDown = (event: KeyboardEvent, day: Date) => {
  const rtl = getComputedStyle(event.currentTarget as Element).direction === "rtl";
  let next = moveTo(event.key, event.shiftKey, day, weekStartsOn, rtl);
  if (!next) return;
  event.preventDefault();
  event.stopPropagation();
  // Days that are off are passed over, for at most a year.
  const by = next < day ? -1 : 1;
  for (let i = 0; i < 366 && matches(next, disabled); i += 1) next = new Date(next.getFullYear(), next.getMonth(), next.getDate() + by);
  if (matches(next, disabled) || !canGo(startOfMonth(next))) return;
  wanted.value = isoOf(next);
  if (!isSameMonth(next, month.value)) go(next);
  void nextTick(() => root.value?.querySelector<HTMLElement>(`[data-day="${wanted.value}"] button`)?.focus());
};
const onSelect = (event: Event, part: "month" | "year") => {
  const value = Number((event.target as HTMLSelectElement).value);
  go(part === "month" ? new Date(month.value.getFullYear(), value) : new Date(value, month.value.getMonth()));
};
</script>

<template>
  <div ref="root" data-slot="calendar" :data-mode="mode" :lang="locale" :class="cn('w-fit text-small text-fg', className)">
    <div :class="STYLES.root">
      <nav :aria-label="l.nav" class="absolute inset-x-0 top-0 flex h-9 items-center justify-between">
        <button
          type="button"
          :aria-label="l.previous"
          :aria-disabled="!canGo(addMonths(month, -1)) || undefined"
          :tabindex="canGo(addMonths(month, -1)) ? undefined : -1"
          :class="STYLES.arrow"
          @click="canGo(addMonths(month, -1)) && go(addMonths(month, -1))"
        >
          <ChevronLeftStrokeIcon aria-hidden="true" class="size-4" />
        </button>
        <button
          type="button"
          :aria-label="l.next"
          :aria-disabled="!canGo(addMonths(month, 1)) || undefined"
          :tabindex="canGo(addMonths(month, 1)) ? undefined : -1"
          :class="STYLES.arrow"
          @click="canGo(addMonths(month, 1)) && go(addMonths(month, 1))"
        >
          <ChevronRightStrokeIcon aria-hidden="true" class="size-4" />
        </button>
      </nav>
      <div class="flex flex-col gap-0.5">
        <div class="flex h-9 items-center justify-center">
          <div v-if="captionLayout === 'dropdown'" class="relative z-10 flex items-center gap-1">
            <span :class="STYLES.dropdown">
              <select :class="STYLES.select" :aria-label="l.month" :value="month.getMonth()" @change="onSelect($event, 'month')">
                <option v-for="one in months" :key="one.value" :value="one.value" :disabled="one.off">{{ one.name }}</option>
              </select>
              <span :class="STYLES.caption" aria-hidden="true"
                >{{ text.month.format(month) }}<ChevronDownStrokeIcon aria-hidden="true" class="size-3 text-fg-muted"
              /></span>
            </span>
            <span :class="STYLES.dropdown">
              <select :class="STYLES.select" :aria-label="l.year" :value="month.getFullYear()" @change="onSelect($event, 'year')">
                <option v-for="year in years" :key="year" :value="year">{{ year }}</option>
              </select>
              <span :class="STYLES.caption" aria-hidden="true"
                >{{ month.getFullYear() }}<ChevronDownStrokeIcon aria-hidden="true" class="size-3 text-fg-muted"
              /></span>
            </span>
            <span role="status" class="sr-only">{{ title }}</span>
          </div>
          <span v-else role="status" :class="STYLES.caption">{{ title }}</span>
        </div>
        <table role="grid" :aria-multiselectable="mode === 'range' || undefined" :aria-label="title" class="border-collapse">
          <thead aria-hidden="true">
            <tr class="flex">
              <th
                v-for="day in weeks[0]"
                :key="day.getDay()"
                scope="col"
                :aria-label="text.weekday.format(day)"
                class="flex size-9 items-center justify-center text-caption font-regular text-fg-muted"
              >
                {{ text.short.format(day).slice(0, 2) }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="week in cells" :key="week[0]!.iso" class="flex">
              <td
                v-for="cell in week"
                :key="cell.iso"
                role="gridcell"
                :aria-selected="cell.selected || undefined"
                :data-day="cell.iso"
                :data-selected="cell.selected || undefined"
                :data-outside="cell.outside || undefined"
                :data-today="cell.today || undefined"
                :class="[
                  STYLES.day,
                  cell.outside && STYLES.outside,
                  cell.off && STYLES.off,
                  cell.today && STYLES.today,
                  cell.selected && STYLES.selected,
                  cell.start && STYLES.start,
                  cell.end && STYLES.end,
                  cell.middle && STYLES.middle,
                  cell.hidden && 'invisible',
                ]"
              >
                <button
                  v-if="!cell.hidden"
                  type="button"
                  :tabindex="cell.iso === target ? 0 : -1"
                  :disabled="cell.off"
                  :aria-label="nameOf(cell)"
                  :class="STYLES.button"
                  @click="pick(cell.day)"
                  @keydown="onKeyDown($event, cell.day)"
                >
                  {{ cell.day.getDate() }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
