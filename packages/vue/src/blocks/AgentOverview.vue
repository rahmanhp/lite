<script setup lang="ts">
import { EnvelopeStrokeIcon, FileTextStrokeIcon, MagnifyingStrokeIcon, PlusStrokeIcon, UsersStrokeIcon } from "@liteds/icons-vue";
import { computed, h, ref, shallowRef, type VNodeChild } from "vue";
import { AgentCard } from "@/components/ui/agent-card";
import { Button } from "@/components/ui/button";
import type { WorkStatus } from "@/components/ui/status-mark";
import { RenderNode } from "@/components/ui/render-node";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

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

const ICONS: Record<string, VNodeChild> = {
  inbox: h(EnvelopeStrokeIcon),
  research: h(MagnifyingStrokeIcon),
  notes: h(FileTextStrokeIcon),
  crm: h(UsersStrokeIcon),
};

const start = { text: content.start, label: content.startLabel, variant: "secondary", next: "running", note: content.started } as const;
/** The one action of each state. */
const actionOf = (status: WorkStatus) =>
  status === "running"
    ? ({ text: content.stop, label: content.stopLabel, variant: "secondary", next: "skipped", note: content.stopped } as const)
    : status === "waiting"
      ? ({ text: content.answer, label: content.answerLabel, variant: undefined, next: "running", note: content.answered } as const)
      : start;

/** Every agent on one page: what it is for, what it does now, and the one action it needs. Filter by state. */

const agents = shallowRef(content.agents);
const filter = ref("all");
const shown = computed(() => agents.value.filter((agent) => filter.value === "all" || agent.status === filter.value));
const change = (id: string, status: WorkStatus, activity: string) =>
  (agents.value = agents.value.map((agent) => (agent.id === id ? { ...agent, status, activity } : agent)));
</script>

<template>
  <div class="w-full max-w-240 @container">
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
        <p class="mt-1 text-small text-fg-muted">{{ content.lead }}</p>
      </div>
      <Button size="sm"> <PlusStrokeIcon aria-hidden="true" />{{ content.add }}</Button>
    </div>
    <ToggleGroup
      type="single"
      size="sm"
      class="mt-5 max-w-full"
      :aria-label="content.filter"
      :model-value="filter"
      @update:model-value="$event && (filter = $event)"
    >
      <ToggleGroupItem v-for="[value, label] in Object.entries(content.filters)" :key="value" :value="value">{{ label }}</ToggleGroupItem>
    </ToggleGroup>
    <ul role="list" class="mt-4 grid gap-4 @min-[34rem]:grid-cols-2">
      <li v-for="agent in shown" :key="agent.id" class="flex">
        <AgentCard
          class="[&>footer]:mt-auto"
          :name="agent.name"
          :role="agent.role"
          :status="agent.status"
          :activity="agent.activity"
          :facts="[
            { label: content.runs, value: agent.runs },
            { label: content.time, value: agent.time },
          ]"
        >
          <template #icon><RenderNode :node="ICONS[agent.id]" /></template>
          <template #actions
            ><!-- One button in every state, so it keeps the focus. -->
            <Button
              size="sm"
              :variant="actionOf(agent.status).variant"
              :aria-label="actionOf(agent.status).label(agent.name)"
              @click="change(agent.id, actionOf(agent.status).next, actionOf(agent.status).note)"
              >{{ actionOf(agent.status).text }}</Button
            >
          </template>
        </AgentCard>
      </li>
    </ul>
    <p v-if="shown.length === 0" class="mt-4 rounded-lg border border-line bg-bg p-8 text-center text-small text-fg-muted">
      {{ content.none }}
    </p>
  </div>
</template>
