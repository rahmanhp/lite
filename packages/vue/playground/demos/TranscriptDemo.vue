<script setup lang="ts">
import { PauseSolidIcon, PlaySolidIcon } from "@liteds/icons-vue";
import { computed, ref, watchPostEffect } from "vue";
import { Button } from "@/components/ui/button";
import { Transcript, type TranscriptSegment } from "@/components/ui/transcript";
import { agentDemo as c } from "@/content/agent-demo";
import { Stack, useRun } from "./live-agents";
import RunButton from "./RunButton.vue";

const { live = false } = defineProps<{
  live?: boolean;
}>();

const segments: TranscriptSegment[] = [...c.transcript];
const end = segments[segments.length - 1].end;
const time = ref(5.6);
const playing = ref(false);
watchPostEffect((onCleanup) => {
  if (!playing.value) return;
  const timer = setInterval(() => (time.value = Math.min(end, time.value + 0.1)), 100);
  onCleanup(() => clearInterval(timer));
});
const on = computed(() => playing.value && time.value < end);
const run = useRun(3, segments.length, 1600);

function onButtonClick() {
  if (time.value >= end) time.value = 0;
  playing.value = !on.value;
}
</script>

<template>
  <Stack v-if="live">
    <Transcript
      class="h-60"
      :segments="segments.slice(0, Math.max(1, run.step)).map((segment, i) => ({ ...segment, interim: run.running && i === run.step - 1 }))"
    />
    <RunButton :run="run" />
  </Stack>
  <Stack v-else>
    <Transcript class="h-60" :segments="segments" :time="time" @seek="time = $event" />
    <Button size="sm" variant="secondary" @click="onButtonClick">
      <PauseSolidIcon v-if="on" aria-hidden="true" /><PlaySolidIcon v-else aria-hidden="true" />{{ on ? c.pause : c.play }}</Button
    >
  </Stack>
</template>
