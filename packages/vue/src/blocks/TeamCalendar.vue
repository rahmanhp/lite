<script setup lang="ts">
import { PlusStrokeIcon } from "@liteds/icons-vue";
import { computed, ref, shallowRef } from "vue";
import { Button } from "@/components/ui/button";
import type { DataTone } from "@/components/ui/data-utils";
import { type CalendarEvent, EventCalendar } from "@/components/ui/event-calendar";
import { FilterChip, FilterChips } from "@/components/ui/filter-chips";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";

/** Example content: replace it with your own. */
const content = {
  title: "Team calendar",
  add: "New event",
  show: "Show calendars",
  close: "Close",
  join: "Join",
  move: "Suggest another time",
  allDay: "All day",
  calendars: {
    team: { label: "Team", tone: "blue" },
    clients: { label: "Clients", tone: "amber" },
    away: { label: "Away", tone: "green" },
  } as Record<string, { label: string; tone: DataTone }>,
  events: [
    { id: "standup", calendar: "team", title: "Standup", start: "2026-12-14T09:00", end: "2026-12-14T09:15", detail: "Everyone, online" },
    {
      id: "review",
      calendar: "team",
      title: "Design review",
      start: "2026-12-16T10:00",
      end: "2026-12-16T11:00",
      detail: "Dina, Bima and Nadia, room 2",
    },
    {
      id: "call",
      calendar: "clients",
      title: "Call with Harbor Labs",
      start: "2026-12-16T13:00",
      end: "2026-12-16T13:45",
      detail: "Dina, online",
    },
    { id: "retro", calendar: "team", title: "Look back", start: "2026-12-18T15:00", end: "2026-12-18T16:00", detail: "Everyone, room 1" },
    {
      id: "visit",
      calendar: "clients",
      title: "Visit to Northwind",
      start: "2026-12-22T09:30",
      end: "2026-12-22T12:00",
      detail: "Bima, at their office",
    },
    { id: "nadia", calendar: "away", title: "Nadia is away", start: "2026-12-07", end: "2026-12-09", detail: "Back on Thursday" },
    { id: "holiday", calendar: "away", title: "Office closed", start: "2026-12-24", end: "2026-12-27", detail: "Everyone" },
  ],
  today: "2026-12-16",
};

const day = new Intl.DateTimeFormat("en-US", { weekday: "long", day: "numeric", month: "long" });

const clock = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" });

/** When a team meets and who is away. Calendars go on and off, and an event opens beside the month. */

const hidden = shallowRef<string[]>([]);
const chosen = ref<string>();
const open = ref(false);
const events = computed<CalendarEvent[]>(() =>
  content.events
    .filter((event) => !hidden.value.includes(event.calendar))
    .map((event) => ({ ...event, tone: content.calendars[event.calendar]!.tone })),
);
const event = computed(() => content.events.find((one) => one.id === chosen.value));
const time = (text: string) => clock.format(new Date(text));

function onEventCalendarEventSelect(one: CalendarEvent) {
  chosen.value = one.id;
  open.value = true;
}
</script>

<template>
  <div class="flex w-full max-w-280 flex-col gap-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
      <Button size="sm"> <PlusStrokeIcon aria-hidden="true" />{{ content.add }}</Button>
    </div>
    <FilterChips :aria-label="content.show">
      <FilterChip
        v-for="[id, calendar] in Object.entries(content.calendars)"
        :key="id"
        :model-value="!hidden.includes(id)"
        @update:model-value="hidden = $event ? hidden.filter((one) => one !== id) : [...hidden, id]"
        >{{ calendar.label }}</FilterChip
      >
    </FilterChips>
    <EventCalendar :events="events" :today="content.today" :default-date="content.today" @event-select="onEventCalendarEventSelect" />
    <Sheet v-model:open="open">
      <SheetContent :close-label="content.close" class="gap-6">
        <template v-if="event">
          <SheetHeader>
            <SheetTitle>{{ event.title }}</SheetTitle>
            <SheetDescription>{{ content.calendars[event.calendar]!.label }}</SheetDescription>
          </SheetHeader>
          <div class="flex flex-col gap-1 text-small">
            <p class="font-medium">{{ day.format(new Date(event.start.includes("T") ? event.start : `${event.start}T00:00`)) }}</p>
            <p>{{ event.start.includes("T") ? `${time(event.start)} to ${time(event.end)}` : content.allDay }}</p>
            <p class="text-fg-muted">{{ event.detail }}</p>
          </div>
          <SheetFooter v-if="event.calendar !== 'away'">
            <Button variant="secondary">{{ content.move }}</Button>
            <Button>{{ content.join }}</Button>
          </SheetFooter>
        </template>
      </SheetContent>
    </Sheet>
  </div>
</template>
