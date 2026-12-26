<script lang="ts">
  import { EnvelopeStrokeIcon, FileTextStrokeIcon, MagnifyingStrokeIcon, PlusStrokeIcon, UsersStrokeIcon } from "@liteds/icons-svelte";
  import { AgentCard } from "@/components/ui/agent-card";
  import { Button } from "@/components/ui/button";
  import type { WorkStatus } from "@/components/ui/status-mark";
  import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
  import type { RenderNode } from "@/lib/node";

  type Agent = { id: string; name: string; role: string; status: WorkStatus; activity: string; runs: number; time: string };

  /** Example content: replace it with your own. */
  const content = {
    title: "Agents",
    lead: "What each one does right now.",
    add: "New agent",
    filter: "Show",
    filters: { all: "All", running: "Working", waiting: "Needs you", pending: "Idle" },
    none: "No agent is in this state.",
    runs: "Runs today",
    time: "Usual time",
    start: "Start",
    startLabel: (name: string) => `Start ${name}`,
    stop: "Stop",
    stopLabel: (name: string) => `Stop ${name}`,
    answer: "Answer",
    answerLabel: (name: string) => `Answer ${name}`,
    started: "Starting a new run",
    stopped: "Stopped by you",
    answered: "Going on with your answer",
    agents: [
      {
        id: "inbox",
        name: "Inbox helper",
        role: "Sorts new mail and drafts answers",
        status: "running",
        activity: "Reading 6 new messages",
        runs: 14,
        time: "40s",
      },
      {
        id: "research",
        name: "Researcher",
        role: "Finds facts and names the source",
        status: "waiting",
        activity: "Which market first: Jakarta or Surabaya?",
        runs: 3,
        time: "5m",
      },
      {
        id: "notes",
        name: "Note taker",
        role: "Writes a summary after each meeting",
        status: "pending",
        activity: "Next: Weekly review, 14:00",
        runs: 2,
        time: "1m",
      },
      {
        id: "crm",
        name: "Customer list",
        role: "Keeps names and companies up to date",
        status: "error",
        activity: "Could not sign in to the customer list",
        runs: 1,
        time: "2m",
      },
    ] as Agent[],
  };

  const ICONS: Record<string, RenderNode> = {
    inbox: inbox,
    research: research,
    notes: notes,
    crm: crm,
  };

  /** Every agent on one page: what it is for, what it does now, and the one action it needs. Filter by state. */

  let agents = $state.raw(content.agents);
  let filter = $state("all");
  const shown = $derived(agents.filter((agent) => filter === "all" || agent.status === filter));
  const change = (id: string, status: WorkStatus, activity: string) =>
    (agents = agents.map((agent) => (agent.id === id ? { ...agent, status, activity } : agent)));
</script>

{#snippet inbox()}
  <EnvelopeStrokeIcon />
{/snippet}

{#snippet research()}
  <MagnifyingStrokeIcon />
{/snippet}

{#snippet notes()}
  <FileTextStrokeIcon />
{/snippet}

{#snippet crm()}
  <UsersStrokeIcon />
{/snippet}

<div class="w-full max-w-240 @container">
  <div class="flex flex-wrap items-start justify-between gap-3">
    <div>
      <h2 class="text-h4 font-semibold">{content.title}</h2>
      <p class="mt-1 text-small text-fg-muted">{content.lead}</p>
    </div>
    <Button size="sm">
      <PlusStrokeIcon aria-hidden="true" />
      {content.add}
    </Button>
  </div>
  <ToggleGroup
    type="single"
    size="sm"
    class="mt-5 max-w-full"
    aria-label={content.filter}
    value={filter}
    onValueChange={(value) => value && (filter = value)}
  >
    {#each Object.entries(content.filters) as [value, label] (value)}
      <ToggleGroupItem {value}>
        {label}
      </ToggleGroupItem>
    {/each}
  </ToggleGroup>
  <ul role="list" class="mt-4 grid gap-4 @min-[34rem]:grid-cols-2">
    {#each shown as agent (agent.id)}
      {@const next =
        agent.status === "running"
          ? { text: content.stop, label: content.stopLabel, status: "skipped", activity: content.stopped }
          : agent.status === "waiting"
            ? { text: content.answer, label: content.answerLabel, status: "running", activity: content.answered }
            : { text: content.start, label: content.startLabel, status: "running", activity: content.started }}
      <!-- One button for every state, so it keeps the focus when it is pressed. -->
      {#snippet actions()}
        <Button
          size="sm"
          variant={agent.status === "waiting" ? "primary" : "secondary"}
          aria-label={next.label(agent.name)}
          onclick={() => change(agent.id, next.status as WorkStatus, next.activity)}
        >
          {next.text}
        </Button>
      {/snippet}
      <li class="flex">
        <AgentCard
          class="[&>footer]:mt-auto"
          name={agent.name}
          role={agent.role}
          icon={ICONS[agent.id]}
          status={agent.status}
          activity={agent.activity}
          facts={[
            { label: content.runs, value: agent.runs },
            { label: content.time, value: agent.time },
          ]}
          {actions}
        />
      </li>
    {/each}
  </ul>
  {#if shown.length === 0}
    <p class="mt-4 rounded-lg border border-line bg-bg p-8 text-center text-small text-fg-muted">{content.none}</p>
  {/if}
</div>
