<script lang="ts">
  import { useRun } from "./live-agents";
  import RunButton from "./RunButton.svelte";
  import Stack from "./Stack.svelte";
  import { type RunSpan, RunTimeline } from "@/components/ui/run-timeline";
  import { agentDemo as c } from "@/content/agent-demo";
  import Render from "@/lib/Render.svelte";

  let { live = false }: { live?: boolean } = $props();

  const total = 15800;
  const run = useRun(live ? 40 : 79, 79, 100);
  const now = $derived(run.step * 200);
  const spans: RunSpan[] = [...c.timeline];
</script>

{#if !live}
  <RunTimeline class="max-w-160" {spans} />
{:else}
  <Stack class="max-w-160">
    <RunTimeline
      spans={spans.filter((span) => span.start <= now).map((span) => ({ ...span, end: (span.end ?? total) <= now ? span.end : undefined }))}
      {now}
    />
    <RunButton {run} />
  </Stack>
{/if}
