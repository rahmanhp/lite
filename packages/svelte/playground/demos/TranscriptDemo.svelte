<script lang="ts">
  import { useRun } from "./live-agents";
  import RunButton from "./RunButton.svelte";
  import Stack from "./Stack.svelte";
  import { PauseSolidIcon, PlaySolidIcon } from "@liteds/icons-svelte";
  import { Button } from "@/components/ui/button";
  import { Transcript, type TranscriptSegment } from "@/components/ui/transcript";
  import { agentDemo as c } from "@/content/agent-demo";

  let { live = false }: { live?: boolean } = $props();

  const segments: TranscriptSegment[] = [...c.transcript];
  const end = segments[segments.length - 1].end;
  let time = $state(5.6);
  let playing = $state(false);
  $effect(() => {
    if (!playing) return;
    const timer = setInterval(() => (time = Math.min(end, time + 0.1)), 100);
    return () => clearInterval(timer);
  });
  const on = $derived(playing && time < end);
  const run = useRun(3, segments.length, 1600);
</script>

{#if live}
  <Stack>
    <Transcript
      class="h-60"
      segments={segments.slice(0, Math.max(1, run.step)).map((segment, i) => ({ ...segment, interim: run.running && i === run.step - 1 }))}
    />
    <RunButton {run} />
  </Stack>
{:else}
  <Stack>
    <Transcript class="h-60" {segments} {time} onSeek={(next) => (time = next)} />
    <Button
      size="sm"
      variant="secondary"
      onclick={() => {
        if (time >= end) time = 0;
        playing = !on;
      }}
    >
      {#if on}
        <PauseSolidIcon aria-hidden="true" />
      {:else}
        <PlaySolidIcon aria-hidden="true" />
      {/if}
      {on ? c.pause : c.play}
    </Button>
  </Stack>
{/if}
