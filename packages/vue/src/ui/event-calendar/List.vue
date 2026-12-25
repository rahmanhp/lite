<script setup lang="ts">
import { computed } from "vue";
import { cn } from "@/lib/cn";
import { dayKey, toneSolid } from "../data-utils";
import { isOn, type Shared, when } from "./event-calendar";
import EventChip from "./EventChip.vue";

const { shared, days } = defineProps<{ shared: Shared; days: Date[] }>();

const filled = computed(() =>
  days.map((day) => ({ day, own: shared.all.filter((event) => isOn(event, day)) })).filter(({ own }) => own.length > 0),
);
</script>

<template>
  <p v-if="filled.length === 0" class="px-4 py-10 text-center text-small text-fg-muted">{{ shared.l.none }}</p>
  <div v-else class="flex flex-col">
    <div v-for="{ day, own } in filled" :key="dayKey(day)" class="border-b border-line p-3 last:border-b-0">
      <h4 :class="cn('px-1 pb-2 text-caption font-semibold', dayKey(day) === dayKey(shared.now) ? 'text-link' : 'text-fg-muted')">
        {{ shared.fullDay(day) }}
      </h4>
      <ul role="list" class="flex flex-col gap-1">
        <li v-for="event in own" :key="event.id">
          <EventChip :event="event" :shared="shared" class="flex w-full items-start gap-3 bg-transparent p-2 text-fg hover:bg-muted">
            <span aria-hidden="true" :class="cn('w-1 shrink-0 self-stretch rounded-full', toneSolid[event.tone ?? 'blue'])"></span>
            <span class="flex min-w-0 flex-col">
              <span class="text-small font-medium">{{ event.title }}</span>
              <span class="text-caption text-fg-muted"
                >{{ when(event, shared) }}<template v-if="event.detail">{{ ` · ${event.detail}` }}</template>
              </span>
            </span>
          </EventChip>
        </li>
      </ul>
    </div>
  </div>
</template>
