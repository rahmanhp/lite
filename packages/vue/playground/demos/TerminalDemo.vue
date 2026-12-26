<script setup lang="ts">
import { computed } from "vue";
import { Terminal } from "@/components/ui/terminal";
import { agentDemo as c } from "@/content/agent-demo";
import { Stack, useRun } from "./live-agents";
import RunButton from "./RunButton.vue";

const { failed = false } = defineProps<{
  failed?: boolean;
}>();

const { title, install, test } = c.terminal;
const run = useRun(test.lines.length, test.lines.length, 500);
const done = computed(() => run.value.step >= test.lines.length);
</script>

<template>
  <Terminal v-if="failed" class="max-w-140" :title="title" :entries="[{ id: 'build', ...c.terminal.failed, exitCode: 1 }]" />
  <Stack v-else class="max-w-140">
    <Terminal
      :title="title"
      :entries="[
        { id: 'install', ...install, exitCode: 0 },
        { id: 'test', command: test.command, output: test.lines.slice(0, run.step).join('\n'), exitCode: done ? 0 : undefined },
      ]"
    />
    <RunButton :run="run" again />
  </Stack>
</template>
