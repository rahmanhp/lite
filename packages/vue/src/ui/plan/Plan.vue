<script setup lang="ts">
import { CheckStrokeIcon, ListCheckStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, useId, useTemplateRef, watchPostEffect } from "vue";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { RenderNode } from "../render-node";
import { LABELS, type PlanStep } from "./plan";

/**
 * What the assistant wants to do, before it does it. Numbered steps on one line, which come in one by one while the
 * plan is written; Start and Edit plan at the end. After Start the card stays as a record, without the buttons.
 */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "title"> {
  class?: HTMLAttributes["class"];
  /** The goal in a few words. */
  title: string;
  /** One or two sentences about the approach. */
  summary?: string;
  steps: PlanStep[];
  /** `writing` while the steps come in, `ready` for an answer, `approved` once it started. */
  status?: "writing" | "ready" | "approved";
  /** The line next to the buttons, such as "About 10 minutes". */
  note?: string;
  onStart?: () => void;
  /** Shows Edit plan when set. */
  onEdit?: () => void;
  labels?: Partial<typeof LABELS>;
}
const { class: className, title, summary, steps, status = "ready", note, onStart, onEdit, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const id = useId();
const root = useTemplateRef<HTMLElement>("root");
let started = false;
const writing = computed(() => status === "writing");
// Start goes away after the press: keep the focus on the card instead of losing it.
watchPostEffect(() => {
  if (status === "approved" && started) root.value?.focus({ preventScroll: true });
  started = false;
});

function onButtonClick() {
  started = true;
  onStart?.();
}
</script>

<template>
  <section
    ref="root"
    data-slot="plan"
    :data-status="status"
    :tabindex="-1"
    :aria-labelledby="`${id}-title`"
    :aria-busy="writing || undefined"
    :class="cn('flex w-full flex-col rounded-lg border border-line bg-bg text-left', className)"
  >
    <header class="flex gap-3 p-4 pb-0">
      <span
        aria-hidden="true"
        :class="
          cn(
            'flex size-8 shrink-0 items-center justify-center rounded-md transition-colors [&_svg]:size-4',
            status === 'approved' ? 'bg-success-subtle text-success' : 'bg-primary-subtle text-link',
          )
        "
      >
        <CheckStrokeIcon v-if="status === 'approved'" class="animate-spring-in" />
        <ListCheckStrokeIcon v-else />
      </span>
      <div class="flex min-w-0 flex-1 flex-col gap-1">
        <p :id="`${id}-title`" class="flex min-h-8 items-center text-small font-medium text-fg">{{ title }}</p>
        <p v-if="summary || $slots.summary" class="text-small text-fg-muted">
          <slot name="summary">{{ summary }}</slot>
        </p>
      </div>
    </header>
    <ol role="list" class="flex flex-col p-4">
      <li v-for="(step, i) in steps" :key="step.id" class="group relative flex animate-message-in gap-3 pb-4 last:pb-0">
        <!-- The line from this number to the next one. -->
        <span aria-hidden="true" class="absolute top-7 bottom-1 left-4 w-px -translate-x-1/2 bg-line group-last:hidden"></span>
        <span
          aria-hidden="true"
          class="mx-1 flex size-6 shrink-0 items-center justify-center rounded-full border border-line bg-bg text-caption font-medium text-fg-muted tabular-nums"
        >
          {{ i + 1 }}
        </span>
        <span class="flex min-w-0 flex-1 flex-col gap-0.5 pt-0.5">
          <span class="text-small text-fg">{{ step.title }}</span>
          <span v-if="step.details" class="text-caption text-fg-muted">
            <RenderNode :node="step.details" />
          </span>
        </span>
      </li>
      <li v-if="writing" aria-hidden="true" class="flex items-center gap-3">
        <span class="mx-1 size-6 shrink-0 animate-pulse rounded-full bg-muted"></span>
        <span class="h-3 w-2/5 animate-pulse rounded-full bg-muted"></span>
      </li>
    </ol>
    <footer
      v-if="status === 'ready' && (onStart || onEdit)"
      class="flex flex-wrap items-center justify-end gap-2 border-t border-line px-4 py-3"
    >
      <span v-if="note || $slots.note" class="mr-auto text-caption text-fg-muted">
        <slot name="note">{{ note }}</slot>
      </span>
      <Button v-if="onEdit" size="sm" variant="ghost" @click="onEdit">{{ l.edit }}</Button>
      <Button v-if="onStart" size="sm" @click="onButtonClick">{{ l.start }}</Button>
    </footer>
    <span role="status" class="sr-only">{{ l[status] }}</span>
  </section>
</template>
