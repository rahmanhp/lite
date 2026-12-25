<script setup lang="ts">
import { ChevronRightStrokeIcon } from "@liteds/icons-vue";
import { cn } from "@/lib/cn";
import { StatusMark } from "../status-mark";
import type { AgentNode, Tree } from "./subagent-tree";

/** The agents of one parent; the agents they started are drawn by this same file. */

const { agents, level, tree } = defineProps<{
  agents: readonly AgentNode[];
  level: number;
  tree: Tree;
}>();

const isParent = (agent: AgentNode) => Boolean(agent.children?.length);
const isOpen = (agent: AgentNode) => isParent(agent) && !tree.closed.has(agent.id);
</script>

<template>
  <li
    v-for="(agent, i) in agents"
    :key="agent.id"
    role="none"
    :class="
      cn(
        'relative animate-message-in',
        // The corner from the line of the parent to this row, and the line on to the next agent.
        level > 0 &&
          'pl-6 before:absolute before:top-0 before:left-0 before:h-5 before:w-4 before:rounded-bl-md before:border-b before:border-l before:border-line-strong after:absolute after:inset-y-0 after:left-0 after:w-px after:bg-line-strong last:after:hidden',
      )
    "
  >
    <div
      role="treeitem"
      :data-agent="agent.id"
      :aria-level="level + 1"
      :aria-posinset="i + 1"
      :aria-setsize="agents.length"
      :aria-expanded="isParent(agent) ? isOpen(agent) : undefined"
      :aria-selected="tree.value === agent.id"
      :tabindex="tree.stop === agent.id ? 0 : -1"
      :class="
        cn(
          'flex min-h-10 items-center gap-2.5 rounded-md px-2 py-1.5 transition-colors focus-visible:-outline-offset-2',
          tree.value === agent.id ? 'bg-muted' : 'hover:bg-surface',
          tree.pressable && 'cursor-pointer',
        )
      "
      @keydown="tree.keydown($event, agent)"
      @focus="tree.focus(agent.id)"
      @click="tree.pick(agent.id)"
    >
      <StatusMark :status="agent.status ?? 'pending'" />
      <span class="flex min-w-0 flex-1 flex-col">
        <span class="truncate text-small font-medium text-fg"
          >{{ agent.name }}<span class="sr-only">, {{ tree.status[agent.status ?? "pending"] }}</span></span
        >
        <span v-if="agent.task" :class="cn('truncate text-caption', agent.status === 'error' ? 'text-danger' : 'text-fg-muted')">{{
          agent.task
        }}</span>
      </span>
      <span v-if="agent.time" class="shrink-0 text-caption text-fg-muted tabular-nums">{{ agent.time }}</span>
      <!-- For the mouse only: with the keyboard, the arrow keys on the row do the same. -->
      <span
        v-if="isParent(agent)"
        data-slot="subagent-toggle"
        class="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-fg-muted transition-colors hover:bg-line hover:text-fg"
        @click.stop="tree.toggle(agent.id, !isOpen(agent))"
      >
        <ChevronRightStrokeIcon
          aria-hidden="true"
          :class="cn('size-3.5 transition-transform duration-(--duration-slow)', isOpen(agent) && 'rotate-90')"
        />
      </span>
    </div>
    <ul v-if="isOpen(agent) && agent.children" role="group" class="ml-4.5">
      <Agents :agents="agent.children" :level="level + 1" :tree="tree" />
    </ul>
  </li>
</template>
