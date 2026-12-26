<script lang="ts">
  import { useRun } from "./live-agents";
  import RunButton from "./RunButton.svelte";
  import Stack from "./Stack.svelte";
  import { Plan } from "@/components/ui/plan";
  import { agentDemo as c } from "@/content/agent-demo";

  /** `writing` plays the plan coming in. */
  let { writing = false }: { writing?: boolean } = $props();

  let approved = $state(false);
  const run = useRun(writing ? 1 : c.plan.steps.length, c.plan.steps.length, 900);
</script>

{#snippet plan()}
  <Plan
    title={c.plan.title}
    summary={c.plan.summary}
    steps={[...c.plan.steps].slice(0, run.step)}
    status={approved ? "approved" : run.step < c.plan.steps.length ? "writing" : "ready"}
    note={c.plan.note}
    onStart={() => (approved = true)}
    onEdit={() => undefined}
  />
{/snippet}

{#if !writing}
  <Stack>
    {@render plan()}
  </Stack>
{:else}
  <Stack>
    {@render plan()}
    <RunButton
      run={{
        ...run,
        start: () => {
          approved = false;
          run.start();
        },
      }}
    />
  </Stack>
{/if}
