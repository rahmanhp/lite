<script setup lang="ts">
import { computed, type HTMLAttributes, ref, shallowRef, useTemplateRef } from "vue";
import { cn } from "@/lib/cn";
import Agents from "./Agents.vue";
import { type AgentNode, flatten, LABELS, type Tree } from "./subagent-tree";

/**
 * An agent and the agents it started, as a tree. Lines join each agent to its parent; the state, the task and the time
 * are on one row. One Tab stop: the arrow keys move, open and close, and Enter picks an agent.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  agents: readonly AgentNode[];
  /** Id of the agent that is shown elsewhere on the page. */
  modelValue?: string;
  /** Called on a press or Enter. */
  "onUpdate:modelValue"?: (id: string) => void;
  /** Ids that start closed. All others are open. */
  defaultClosed?: string[];
  labels?: Partial<typeof LABELS>;
}
const {
  class: className,
  agents,
  modelValue: value,
  "onUpdate:modelValue": onValueChange,
  defaultClosed = [],
  labels,
} = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const root = useTemplateRef<HTMLUListElement>("root");
const closed = shallowRef(new Set(defaultClosed));
const active = ref<string>();
const rows = computed(() => flatten(agents, closed.value));
const isShown = (id?: string) => rows.value.some((row) => row.agent.id === id);
const stop = computed(() => (isShown(active.value) ? active.value : isShown(value) ? value : rows.value[0]?.agent.id));

const toggle = (id: string, open: boolean) => {
  const next = new Set(closed.value);
  if (open) next.delete(id);
  else next.add(id);
  closed.value = next;
};
const go = (id?: string) => {
  if (!id) return;
  active.value = id;
  root.value?.querySelector<HTMLElement>(`[data-agent="${CSS.escape(id)}"]`)?.focus();
};
const onKeyDown = (event: KeyboardEvent, agent: AgentNode) => {
  const at = rows.value.findIndex((row) => row.agent.id === agent.id);
  const parent = agent.children?.length;
  const open = !closed.value.has(agent.id);
  const keys: Record<string, () => void> = {
    ArrowDown: () => go(rows.value[at + 1]?.agent.id),
    ArrowUp: () => go(rows.value[at - 1]?.agent.id),
    Home: () => go(rows.value[0]?.agent.id),
    End: () => go(rows.value[rows.value.length - 1]?.agent.id),
    ArrowRight: () => parent && (open ? go(agent.children?.[0]!.id) : toggle(agent.id, true)),
    ArrowLeft: () => (parent && open ? toggle(agent.id, false) : go(rows.value[at]!.parent)),
    Enter: () => onValueChange?.(agent.id),
    " ": () => onValueChange?.(agent.id),
  };
  if (!keys[event.key]) return;
  event.preventDefault();
  event.stopPropagation();
  keys[event.key]!();
};

const tree = computed<Tree>(() => ({
  closed: closed.value,
  value,
  stop: stop.value,
  status: l.value.status,
  pressable: Boolean(onValueChange),
  focus: (id) => (active.value = id),
  keydown: onKeyDown,
  pick: (id) => {
    active.value = id;
    onValueChange?.(id);
  },
  toggle,
}));
</script>

<template>
  <ul
    ref="root"
    data-slot="subagent-tree"
    role="tree"
    :aria-label="l.tree"
    :class="cn('w-full rounded-lg border border-line bg-bg p-2 text-left', className)"
  >
    <Agents :agents="agents" :level="0" :tree="tree" />
  </ul>
</template>
