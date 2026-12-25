<script setup lang="ts">
import { RobotStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, type VNodeChild } from "vue";
import { cn } from "@/lib/cn";
import { RenderNode } from "../render-node";
import type { WorkStatus } from "../status-mark";
import { BADGE, LABELS } from "./agent-card";

/**
 * One agent: who it is, what it is for and what it does now. While it works, its dot sends out a ring and the activity
 * line shimmers. The state is always written in words.
 */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "role"> {
  class?: HTMLAttributes["class"];
  /** What this agent is for, in one line. */
  role?: string;
  name: string;
  /** An icon or an image. A robot when left out. */
  icon?: string;
  status?: WorkStatus;
  /** What it does right now, or what came out. */
  activity?: string;
  /** The tools it can use. */
  tools?: string[];
  /** Small facts in the footer, such as the model, the time and the cost. */
  facts?: { label: string; value: VNodeChild }[];
  /** Buttons, such as Open or Stop. */
  actions?: string;
  labels?: Partial<typeof LABELS>;
}
const { class: className, role, name, icon, status = "pending", activity, tools = [], facts = [], actions, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const working = computed(() => status === "running");
</script>

<template>
  <article
    data-slot="agent-card"
    :data-status="status"
    :aria-label="name"
    :class="cn('flex w-full flex-col gap-3 rounded-lg border border-line bg-bg p-4 text-left', className)"
  >
    <header class="flex items-start gap-3">
      <span
        aria-hidden="true"
        class="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-fg [&_img]:size-full [&_img]:object-cover [&_svg]:size-5"
      >
        <slot name="icon">
          <template v-if="icon">{{ icon }}</template>
          <RobotStrokeIcon v-else />
        </slot>
      </span>
      <span class="flex min-w-0 flex-1 flex-col gap-0.5">
        <span class="truncate text-small font-medium text-fg">{{ name }}</span>
        <span v-if="role || $slots.role" class="text-caption text-fg-muted">
          <slot name="role">{{ role }}</slot>
        </span>
      </span>
      <span
        role="status"
        :class="
          cn('inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2 text-caption font-medium transition-colors', BADGE[status])
        "
      >
        <span aria-hidden="true" class="relative flex size-1.5">
          <span v-if="working" class="absolute inset-0 animate-ping rounded-full bg-current"></span>
          <span class="relative size-1.5 rounded-full bg-current"></span>
        </span>
        {{ l.status[status] }}
      </span>
    </header>
    <p v-if="activity || $slots.activity" :class="cn('text-small', status === 'error' ? 'text-danger' : 'text-fg-muted')">
      <span v-if="working" class="animate-shimmer bg-shimmer">
        <slot name="activity">{{ activity }}</slot>
      </span>
      <slot v-else name="activity">{{ activity }}</slot>
    </p>
    <ul v-if="tools.length > 0" role="list" :aria-label="l.tools" class="flex flex-wrap gap-1.5">
      <li v-for="tool in tools" :key="tool" class="rounded-sm bg-muted px-1.5 py-0.5 text-caption text-fg-muted">{{ tool }}</li>
    </ul>
    <footer
      v-if="facts.length > 0 || actions || $slots.actions"
      class="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-3"
    >
      <dl v-if="facts.length > 0" class="flex flex-wrap gap-x-5 gap-y-1.5">
        <div v-for="fact in facts" :key="fact.label" class="flex flex-col">
          <dt class="text-caption text-fg-muted">{{ fact.label }}</dt>
          <dd class="text-caption font-medium text-fg tabular-nums">
            <RenderNode :node="fact.value" />
          </dd>
        </div>
      </dl>
      <div v-if="actions || $slots.actions" class="ml-auto flex items-center gap-2">
        <slot name="actions">{{ actions }}</slot>
      </div>
    </footer>
  </article>
</template>
