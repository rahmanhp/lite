<script setup lang="ts">
import { ref } from "vue";
import { type CalendarView, EventCalendar } from "@/components/ui/event-calendar";
import { fill } from "@/components/ui/input-utils";
import { dataDemo as c } from "@/content/data-demo";

const { view = "month" } = defineProps<{
  view?: CalendarView;
}>();

const chosen = ref("");
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <EventCalendar
      :events="[...c.calendar.events]"
      :default-date="c.calendar.today"
      :today="c.calendar.today"
      :default-view="view"
      @event-select="chosen = $event.title"
    />
    <p role="status" class="text-small text-fg-muted">{{ chosen ? fill(c.calendar.chosen, { name: chosen }) : c.calendar.help }}</p>
  </div>
</template>
