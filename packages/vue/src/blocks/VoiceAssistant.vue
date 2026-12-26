<script setup lang="ts">
import { elementOf } from "@/lib/focus";
import { MicrophoneStrokeIcon, PlaySolidIcon } from "@liteds/icons-vue";
import { type ComponentPublicInstance, computed, ref, useTemplateRef, watchPostEffect } from "vue";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Toggle } from "@/components/ui/toggle";
import { Transcript, type TranscriptSegment } from "@/components/ui/transcript";
import { VoiceOrb, type VoiceOrbStatus } from "@/components/ui/voice-orb";

/** Example content: replace it with your own. */
const content = {
  title: "Talk it through",
  idle: "Ask out loud. You can stop at any time.",
  start: "Start talking",
  again: "Start again",
  mute: "Mute",
  muted: "You are muted",
  end: "End",
  ended: (time: string) => `Ended after ${time}`,
  transcript: "What was said",
  /** The example plays this talk. Send the voice to your model here instead. */
  talk: [
    { id: "ask", speaker: "Ana", start: 0, end: 3.5, text: "What is left before we can launch on Tuesday?" },
    { id: "answer", speaker: "Assistant", start: 5, end: 10, text: "Two things: the final pictures, and a yes from Bima on the price." },
    { id: "ask-more", speaker: "Ana", start: 11, end: 13.5, text: "Remind Bima this afternoon, please." },
    { id: "answer-more", speaker: "Assistant", start: 15, end: 18.5, text: "Done. Bima gets a reminder at three." },
  ] as TranscriptSegment[],
  person: "Ana",
};

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** A made-up loudness for the example. Give the orb a `stream` when you have a microphone. */
const loudness = (t: number) => Math.max(0, 0.45 + 0.3 * Math.sin(t * 9) + 0.2 * Math.sin(t * 23));

/** A conversation by voice: the orb shows whose turn it is, the words show up under it, and the transcript stays after. */

const time = ref(0);
const state = ref<"idle" | "on" | "ended">("idle");
const muted = ref(false);
const button = useTemplateRef<ComponentPublicInstance>("button");
const { talk } = content;
const last = talk[talk.length - 1]!.end;
const on = computed(() => state.value === "on" && time.value < last + 1);

watchPostEffect((onCleanup) => {
  if (!on.value || muted.value) return;
  const timer = setInterval(() => (time.value = time.value + 0.1), 100);
  onCleanup(() => clearInterval(timer));
});

const now = computed(() => talk.find((part) => time.value >= part.start && time.value < part.end));
const said = computed(() => talk.filter((part) => part.start <= time.value));
const latest = computed(() => said.value[said.value.length - 1]!);
const status = computed<VoiceOrbStatus>(() =>
  state.value !== "on" || !on.value
    ? "idle"
    : now.value
      ? now.value.speaker === content.person
        ? "listening"
        : "speaking"
      : latest.value.speaker === content.person
        ? "thinking"
        : "listening",
);
const finished = computed(() => state.value === "ended" || (state.value === "on" && !on.value));

const start = () => {
  time.value = 0;
  muted.value = false;
  state.value = "on";
};

function onButtonClick() {
  state.value = "ended";
  // Start again takes the place of End: keep the focus there.
  requestAnimationFrame(() => elementOf(button.value)?.focus());
}
</script>

<template>
  <Card class="w-full max-w-120 items-center gap-6 p-6 text-center">
    <div class="flex flex-col gap-1">
      <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
      <p class="text-small text-fg-muted">{{ finished ? content.ended(clock(Math.min(time, last))) : on ? clock(time) : content.idle }}</p>
    </div>
    <VoiceOrb :status="status" :level="now && !muted ? loudness(time) : 0" :size="finished ? 'sm' : 'md'" :show-label="on" />
    <p v-if="on" aria-live="polite" class="flex min-h-12 max-w-80 items-start justify-center text-small text-fg">
      {{ muted ? content.muted : latest?.text }}
    </p>
    <section v-if="finished && said.length > 0" :aria-label="content.transcript" class="w-full">
      <Transcript :segments="said" />
    </section>
    <div class="flex gap-2">
      <template v-if="on">
        <Toggle v-model="muted">{{ content.mute }}</Toggle>
        <Button variant="danger" @click="onButtonClick">{{ content.end }}</Button> </template
      ><Button v-else ref="button" :variant="finished ? 'secondary' : 'primary'" @click="start">
        <PlaySolidIcon v-if="finished" aria-hidden="true" /><MicrophoneStrokeIcon v-else aria-hidden="true" />{{
          finished ? content.again : content.start
        }}</Button
      >
    </div>
  </Card>
</template>
