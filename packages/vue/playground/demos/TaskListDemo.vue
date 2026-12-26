<script setup lang="ts">
import type { WorkStatus } from "@/components/ui/status-mark";
import { TaskList } from "@/components/ui/task-list";
import { agentDemo as c } from "@/content/agent-demo";
import { Stack, useRun } from "./live-agents";
import RunButton from "./RunButton.vue";

const { error = false } = defineProps<{
  error?: boolean;
}>();

const run = useRun(2, c.tasks.length, 1400);
const status = (i: number): WorkStatus => (i < run.value.step ? "done" : i === run.value.step ? "running" : "pending");
</script>

<template>
  <TaskList
    v-if="error"
    class="max-w-120"
    :tasks="
      c.tasks.map((task, i) => ({
        ...task,
        status: i === 3 ? 'error' : i === 2 ? 'skipped' : 'done',
        details: i === 3 ? c.taskError : undefined,
      }))
    "
  />
  <Stack v-else>
    <TaskList
      :tasks="c.tasks.map((task, i) => ({ ...task, status: status(i), details: status(i) === 'running' ? task.details : undefined }))"
    />
    <RunButton :run="run" again />
  </Stack>
</template>
