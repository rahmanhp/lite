<script setup lang="ts">
import { ref } from "vue";
import { Button } from "@/components/ui/button";
import { CopyField } from "@/components/ui/copy-field";
import { Countdown } from "@/components/ui/countdown";
import { Input } from "@/components/ui/input";

/** Example content: replace it with your own. */
const content = {
  title: "Something quiet is coming",
  lead: "A calm place for your notes, on every device you own. Join the list and get in first.",
  opens: "Opens on 2 March 2027, 9:00 in Jakarta",
  date: "2027-03-02T09:00:00+07:00",
  open: "We are open. Come in.",
  field: "Email address",
  placeholder: "you@example.com",
  join: "Join the waitlist",
  note: "One letter when we open. Nothing else.",
  error: "Enter an email address, such as you@example.com.",
  joined: "You are on the list",
  joinedText: "Your place is 1,284. Every friend who joins with your link moves you up by ten.",
  link: "Your link",
  url: "https://example.com/r/7k2p",
} as const;

/** A page before the launch: the date, one field, and a link to share once people are on the list. */

const email = ref("");
const state = ref<"idle" | "error" | "done">("idle");

function onFormSubmit(event: SubmitEvent) {
  event.preventDefault();
  state.value = /^\S+@\S+\.\S+$/.test(email.value.trim()) ? "done" : "error";
}

function onInputInput(event: Event) {
  email.value = (event.target as HTMLInputElement).value;
  state.value = "idle";
}
</script>

<template>
  <section class="flex w-full flex-col items-center gap-6 rounded-xl border border-line bg-surface px-5 py-12 text-center @container">
    <div class="flex max-w-130 flex-col gap-3">
      <h2 class="text-h2 font-semibold text-balance">{{ content.title }}</h2>
      <p class="text-body text-fg-muted">{{ content.lead }}</p>
    </div>
    <div class="flex flex-col items-center gap-2">
      <Countdown :to="content.date" :labels="{ ended: content.open }" />
      <p class="text-caption text-fg-muted">{{ content.opens }}</p>
    </div>
    <div v-if="state === 'done'" role="status" class="flex w-full max-w-100 flex-col gap-3">
      <p class="text-h6 font-semibold">{{ content.joined }}</p>
      <p class="text-small text-fg-muted">{{ content.joinedText }}</p>
      <CopyField :aria-label="content.link" :value="content.url" />
    </div>
    <form v-else novalidate class="w-full max-w-110" @submit="onFormSubmit">
      <div class="flex flex-wrap gap-2">
        <Input
          type="email"
          autocomplete="email"
          :aria-label="content.field"
          :aria-invalid="state === 'error'"
          aria-describedby="waitlist-note"
          :placeholder="content.placeholder"
          :value="email"
          @input="onInputInput"
          class="min-w-45 flex-1"
        />
        <Button type="submit" class="grow @min-[24rem]:grow-0">{{ content.join }}</Button>
      </div>
      <p
        id="waitlist-note"
        aria-live="polite"
        :class="state === 'error' ? 'mt-2 text-caption text-danger' : 'mt-2 text-caption text-fg-muted'"
      >
        {{ state === "error" ? content.error : content.note }}
      </p>
    </form>
  </section>
</template>
