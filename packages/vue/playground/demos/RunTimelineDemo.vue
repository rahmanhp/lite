<script setup lang="ts">
import { computed } from "vue";
import { type RunSpan, RunTimeline } from "@/components/ui/run-timeline";
import { agentDemo as c } from "@/content/agent-demo";
import { Stack, useRun } from "./live-agents";
import RunButton from "./RunButton.vue";

const { live = false } = defineProps<{
  live?: boolean;
}>();

const total = 15800;
const run = useRun(live ? 40 : 79, 79, 100);
const now = computed(() => run.value.step * 200);
const spans: RunSpan[] = [...c.timeline];
</script>

<template>
  <RunTimeline v-if="!live" class="max-w-160" :spans="spans" />
  <Stack v-else class="max-w-160">
    <RunTimeline
      :spans="
        spans.filter((span) => span.start <= now).map((span) => ({ ...span, end: (span.end ?? total) <= now ? span.end : undefined }))
      "
      :now="now"
    />
    <RunButton :run="run" />
  </Stack>
</template>
