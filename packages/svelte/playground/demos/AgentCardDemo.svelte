<script lang="ts">
  import { MagnifyingStrokeIcon, PencilStrokeIcon } from "@liteds/icons-svelte";
  import { AgentCard } from "@/components/ui/agent-card";
  import { Button } from "@/components/ui/button";
  import { agentDemo as c } from "@/content/agent-demo";

  let { waiting = false }: { waiting?: boolean } = $props();

  let stopped = $state(false);
  const { research, writer } = c.agents;
</script>

{#if waiting}
  <AgentCard class="max-w-100" name={writer.name} role={writer.role} status="waiting" activity={writer.activity}>
    {#snippet icon()}
      <PencilStrokeIcon />
    {/snippet}
    {#snippet actions()}
      <Button size="sm">
        {c.agents.answer}
      </Button>
    {/snippet}
  </AgentCard>
{:else}
  <AgentCard
    class="max-w-100"
    name={research.name}
    role={research.role}
    status={stopped ? "skipped" : "running"}
    activity={research.activity}
    tools={[...research.tools]}
    facts={[...research.facts]}
  >
    {#snippet icon()}
      <MagnifyingStrokeIcon />
    {/snippet}
    {#snippet actions()}
      <Button size="sm" variant="secondary" onclick={() => (stopped = !stopped)}>
        {stopped ? c.run : c.agents.stop}
      </Button>
    {/snippet}
  </AgentCard>
{/if}
