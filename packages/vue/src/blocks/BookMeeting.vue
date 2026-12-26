<script setup lang="ts">
import { vFocus } from "@/lib/focus";
import { ArrowLeftStrokeIcon, CheckCircleStrokeIcon, ClockStrokeIcon, GlobeStrokeIcon, VideoCameraStrokeIcon } from "@liteds/icons-vue";
import { computed, ref, shallowRef } from "vue";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TagInput } from "@/components/ui/tag-input";
import { Textarea } from "@/components/ui/textarea";

/** Example content: replace it with your own. */
const content = {
  host: "Ana Putri",
  initials: "AP",
  title: "Meet the design team",
  text: "Show us what you are working on, and we help you with the next step.",
  facts: ["30 minutes", "Video call", "Jakarta time, GMT+7"],
  pick: "Pick a time",
  /** The example starts on this day, so it looks the same every day. Use `new Date()` instead. */
  today: new Date(2027, 0, 11),
  start: new Date(2027, 0, 14),
  times: ["9:00", "9:30", "10:30", "13:00", "14:30", "16:00"],
  /** Taken on Fridays. */
  taken: ["9:00", "13:00"],
  back: "Other time",
  name: "Your name",
  email: "Email",
  guests: "Guests",
  guestsHint: "Email addresses, press Enter after each.",
  notes: "What do you want to talk about?",
  book: "Book this time",
  booked: "It is in the calendar",
  bookedText: (email: string) => `The invitation is on its way to ${email}.`,
  change: "Change the time",
};

const ICONS = [ClockStrokeIcon, VideoCameraStrokeIcon, GlobeStrokeIcon];

const day = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" });

/** Book a meeting in two steps: a day with its free times, then who comes. Weekends and past days are off. */

const date = shallowRef(content.start);
const time = ref<string | null>(null);
const booked = ref("");
const times = computed(() => content.times.filter((option) => date.value.getDay() !== 5 || !content.taken.includes(option)));
const reset = () => {
  time.value = null;
  booked.value = "";
};

function onFormSubmit(event: SubmitEvent) {
  event.preventDefault();
  booked.value = String(new FormData(event.currentTarget as HTMLFormElement).get("email"));
}
</script>

<template>
  <div class="w-full max-w-240 @container">
    <div class="grid rounded-lg border border-line bg-bg @lg:grid-cols-[16rem_1fr]">
      <div class="flex flex-col gap-4 border-b border-line p-4 @sm:p-6 @lg:border-r @lg:border-b-0">
        <div class="flex items-center gap-2 text-small text-fg-muted">
          <Avatar :size="32">
            <AvatarFallback>{{ content.initials }}</AvatarFallback> </Avatar
          >{{ content.host }}
        </div>
        <div>
          <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
          <p class="mt-1 text-small text-fg-muted">{{ content.text }}</p>
        </div>
        <ul class="flex flex-wrap gap-x-5 gap-y-2 text-small text-fg-muted @lg:flex-col">
          <li v-for="(fact, i) in content.facts" :key="fact" class="flex items-center gap-2">
            <component :is="ICONS[i]" aria-hidden="true" class="size-4" />{{ fact }}
          </li>
        </ul>
      </div>
      <div v-if="booked" role="status" class="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
        <CheckCircleStrokeIcon aria-hidden="true" class="size-10 text-success" />
        <h3 class="text-h5 font-semibold">{{ content.booked }}</h3>
        <p class="text-small font-medium">{{ day.format(date) }}, {{ time }}</p>
        <p class="text-small text-fg-muted">{{ content.bookedText(booked) }}</p>
        <Button size="sm" variant="ghost" class="mt-2" v-focus @click="reset">{{ content.change }}</Button>
      </div>
      <form v-else-if="time" class="flex flex-col gap-4 p-4 @sm:p-6" @submit="onFormSubmit">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="text-small font-semibold">{{ day.format(date) }}, {{ time }}</h3>
          <Button type="button" size="sm" variant="ghost" @click="reset">
            <ArrowLeftStrokeIcon aria-hidden="true" />{{ content.back }}</Button
          >
        </div>
        <div class="grid gap-4 @min-[30rem]:grid-cols-2">
          <div class="flex flex-col gap-1.5">
            <Label for="book-meeting-name">{{ content.name }}</Label>
            <Input id="book-meeting-name" name="name" autocomplete="name" required v-focus />
          </div>
          <div class="flex flex-col gap-1.5">
            <Label for="book-meeting-email">{{ content.email }}</Label>
            <Input id="book-meeting-email" name="email" type="email" autocomplete="email" required />
          </div>
        </div>
        <div class="flex flex-col gap-1.5">
          <Label for="book-meeting-guests">{{ content.guests }}</Label>
          <TagInput id="book-meeting-guests" name="guests" pattern="[^@ ]+@[^@ ]+\.[^@ ]+" aria-describedby="book-meeting-hint" />
          <p id="book-meeting-hint" class="text-caption text-fg-muted">{{ content.guestsHint }}</p>
        </div>
        <div class="flex flex-col gap-1.5">
          <Label for="book-meeting-notes">{{ content.notes }}</Label>
          <Textarea id="book-meeting-notes" name="notes" :rows="3" />
        </div>
        <Button type="submit" class="self-end">{{ content.book }}</Button>
      </form>
      <div v-else class="grid gap-6 p-4 @min-[36rem]:grid-cols-[auto_1fr] @sm:p-6">
        <Calendar
          class="justify-self-center"
          mode="single"
          required
          :today="content.today"
          :default-month="content.start"
          :model-value="date"
          @update:model-value="date = $event ?? date"
          :disabled="[{ before: content.today }, { dayOfWeek: [0, 6] }]"
        />
        <section aria-labelledby="book-meeting-times" class="flex flex-col gap-3">
          <div>
            <h3 id="book-meeting-times" class="text-small font-semibold">{{ content.pick }}</h3>
            <p aria-live="polite" class="text-caption text-fg-muted">{{ day.format(date) }}</p>
          </div>
          <ul class="grid grid-cols-2 gap-2 @min-[24rem]:grid-cols-3 @min-[36rem]:grid-cols-2">
            <li v-for="option in times" :key="option" class="flex">
              <Button size="sm" variant="secondary" class="w-full" @click="time = option">{{ option }}</Button>
            </li>
          </ul>
        </section>
      </div>
    </div>
  </div>
</template>
