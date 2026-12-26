<script lang="ts">
  import { useRun } from "./live-agents";
  import RunButton from "./RunButton.svelte";
  import Stack from "./Stack.svelte";
  import type { WorkStatus } from "@/components/ui/status-mark";
  import { TaskList } from "@/components/ui/task-list";
  import { agentDemo as c } from "@/content/agent-demo";

  let { error = false }: { error?: boolean } = $props();

  const run = useRun(2, c.tasks.length, 1400);
  const status = (i: number): WorkStatus => (i < run.step ? "done" : i === run.step ? "running" : "pending");
</script>

{#if error}
  <TaskList
    class="max-w-120"
    tasks={c.tasks.map((task, i) => ({
      ...task,
      status: i === 3 ? "error" : i === 2 ? "skipped" : "done",
      details: i === 3 ? c.taskError : undefined,
    }))}
  />
{:else}
  <Stack>
    <TaskList
      tasks={c.tasks.map((task, i) => ({ ...task, status: status(i), details: status(i) === "running" ? task.details : undefined }))}
    />
    <RunButton {run} again />
  </Stack>
{/if}
