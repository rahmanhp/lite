<script lang="ts">
  import { useRun } from "./live-agents";
  import RunButton from "./RunButton.svelte";
  import Stack from "./Stack.svelte";
  import { Terminal } from "@/components/ui/terminal";
  import { agentDemo as c } from "@/content/agent-demo";

  let { failed = false }: { failed?: boolean } = $props();

  const { title, install, test } = c.terminal;
  const run = useRun(test.lines.length, test.lines.length, 500);
  const done = $derived(run.step >= test.lines.length);
</script>

{#if failed}
  <Terminal class="max-w-140" {title} entries={[{ id: "build", ...c.terminal.failed, exitCode: 1 }]} />
{:else}
  <Stack class="max-w-140">
    <Terminal
      {title}
      entries={[
        { id: "install", ...install, exitCode: 0 },
        { id: "test", command: test.command, output: test.lines.slice(0, run.step).join("\n"), exitCode: done ? 0 : undefined },
      ]}
    />
    <RunButton {run} again />
  </Stack>
{/if}
