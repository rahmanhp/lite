<script setup lang="ts">
import { computed } from "vue";
import { cn } from "@/lib/cn";
import { addDays, dayKey, daysBetween, startOfWeek, toneSolid } from "../data-utils";
import { fill } from "../input-utils";
import { isOn, monthDays, type Placed, type Shared } from "./event-calendar";
import EventChip from "./EventChip.vue";
import List from "./List.vue";

const { shared, titleId, weekStartsOn } = defineProps<{ shared: Shared; titleId: string; weekStartsOn: 0 | 1 }>();

const first = computed(() => startOfWeek(new Date(shared.date.getFullYear(), shared.date.getMonth(), 1), weekStartsOn));
const weeks = computed(() => {
  const days = monthDays(shared.date);
  const count = Math.ceil((daysBetween(first.value, days[days.length - 1]!) + 1) / 7);
  return Array.from({ length: count }, (_, w) => Array.from({ length: 7 }, (_, d) => cellOf(addDays(first.value, w * 7 + d))));
});
const isLong = (event: Placed) => event.whole || daysBetween(event.from, event.to) > 0;

function cellOf(day: Date) {
  const { all, date, now, fullDay, l } = shared;
  const own = all.filter((event) => isOn(event, day));
  const outside = day.getMonth() !== date.getMonth();
  const isToday = dayKey(day) === dayKey(now);
  const count = own.length === 0 ? l.none : own.length === 1 ? l.oneEvent : fill(l.events, { count: own.length });
  return {
    day,
    own,
    outside,
    isToday,
    chosen: dayKey(day) === dayKey(date),
    name: `${fullDay(day)}, ${count}`,
    shown: own.length > 3 ? 2 : 3,
    number: cn(
      "inline-flex size-6 items-center justify-center rounded-full text-caption tabular-nums",
      isToday ? "bg-primary font-semibold text-primary-fg" : outside ? "text-fg-muted" : "text-fg",
    ),
  };
}
</script>

<template>
  <table :aria-labelledby="titleId" class="w-full table-fixed border-collapse">
    <thead>
      <tr>
        <th v-for="(_, i) in 7" :key="i" scope="col" class="h-8 text-center text-caption font-medium text-fg-muted">
          {{ shared.weekday(addDays(first, i)) }}
        </th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="(week, w) in weeks" :key="w" class="border-t border-line">
        <td
          v-for="({ day, own, outside, isToday, chosen, name, shown, number }, d) in week"
          :key="d"
          :aria-current="isToday ? 'date' : undefined"
          :class="cn('h-14 border-l border-line p-0 align-top first:border-l-0 @min-[40rem]:h-28', outside && 'bg-surface')"
        >
          <!-- Narrow: the day is a button with dots, and its events are listed under the month. -->
          <button
            type="button"
            :aria-pressed="chosen"
            :aria-label="name"
            @click="shared.setDate(day)"
            :class="
              cn(
                'flex h-14 w-full cursor-pointer flex-col items-center gap-1 pt-1.5 -outline-offset-2 @min-[40rem]:hidden',
                chosen && 'bg-muted',
              )
            "
          >
            <span :class="number">{{ day.getDate() }}</span>
            <span class="flex h-1.5 gap-0.5">
              <span
                v-for="event in own.slice(0, 3)"
                :key="event.id"
                :class="cn('size-1.5 rounded-full', toneSolid[event.tone ?? 'blue'])"
              ></span>
            </span>
          </button>
          <div class="hidden h-full flex-col gap-0.5 p-1 @min-[40rem]:flex">
            <button
              v-if="shared.onDaySelect"
              type="button"
              :aria-label="name"
              @click="shared.onDaySelect(dayKey(day))"
              :class="cn(number, 'cursor-pointer transition-colors', !isToday && 'hover:bg-muted')"
            >
              {{ day.getDate() }}
            </button>
            <span v-else :class="number">{{ day.getDate() }}</span>
            <template v-for="event in own.slice(0, shown)" :key="event.id">
              <EventChip v-if="isLong(event)" :event="event" :shared="shared" class="flex h-5 w-full items-center px-1.5" />
              <EventChip
                v-else
                :event="event"
                :shared="shared"
                class="flex h-5 w-full items-center gap-1 bg-transparent px-1 text-fg hover:bg-muted"
              >
                <span aria-hidden="true" :class="cn('size-1.5 shrink-0 rounded-full', toneSolid[event.tone ?? 'blue'])"></span>
                <span class="min-w-0 truncate">{{ event.title }}</span>
                <span class="sr-only">, {{ shared.time(event.from) }}</span>
              </EventChip>
            </template>
            <span v-if="own.length > shown" class="px-1.5 text-caption text-fg-muted">
              {{ fill(shared.l.more, { count: own.length - shown }) }}
            </span>
          </div>
        </td>
      </tr>
    </tbody>
  </table>
  <div class="border-t border-line @min-[40rem]:hidden">
    <List :shared="shared" :days="[shared.date]" />
  </div>
</template>
