<script setup lang="ts">
import { computed, type HTMLAttributes, useId, useTemplateRef, watchPostEffect } from "vue";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { LABELS, TILES } from "./approval";

/**
 * Figma `Web / Approval`: a yes or no before the assistant does something that matters. The card stays in the
 * conversation and never takes the focus when it appears; after the answer it says what was chosen.
 */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "title"> {
  class?: HTMLAttributes["class"];
  /** The action as a short question, such as "Send this email?". */
  title: string;
  /** Who or what it touches, and if it can be undone. */
  details?: string;
  /** Hides the buttons after an answer. */
  status?: "waiting" | "approved" | "denied";
  /** The line after an answer, such as "Allowed once, at 9:41". */
  result?: string;
  onDeny?: () => void;
  /** Set to false for actions that need a yes every time, such as a payment. */
  allowAlways?: boolean;
  labels?: Partial<typeof LABELS>;
}
const { class: className, title, details, status = "waiting", result, onDeny, allowAlways = true, labels } = defineProps<Props>();
const emit = defineEmits<{
  allow: [scope: "once" | "always"];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const id = useId();
const card = useTemplateRef<HTMLDivElement>("card");
let answered = false;
const waiting = computed(() => status === "waiting");
// The buttons go away after an answer: keep the focus on the card instead of losing it.
watchPostEffect(() => {
  if (!waiting.value && answered) card.value?.focus({ preventScroll: true });
  answered = false;
});
const answer = (run?: () => void) => {
  answered = true;
  run?.();
};
const tileIcon = computed(() => TILES[status]);
const line = computed(() => (waiting.value ? details : (result ?? l.value[status as "approved" | "denied"])));
</script>

<template>
  <div
    ref="card"
    data-slot="approval"
    :data-status="status"
    role="group"
    :tabindex="-1"
    :aria-labelledby="`${id}-title`"
    :aria-describedby="line ? `${id}-details` : undefined"
    :class="cn('flex w-full flex-col gap-3 rounded-lg border border-line bg-bg p-4', className)"
  >
    <div :class="cn('flex gap-3', waiting ? 'items-start' : 'items-center')">
      <span
        aria-hidden="true"
        :class="cn('flex size-8 shrink-0 items-center justify-center rounded-md transition-colors [&_svg]:size-4', tileIcon[0])"
      >
        <component :is="tileIcon[1]" />
      </span>
      <div aria-live="polite" class="flex min-w-0 flex-1 flex-col gap-0.5">
        <p :id="`${id}-title`" class="text-small font-medium text-fg">{{ title }}</p>
        <p v-if="line" :id="`${id}-details`" class="text-caption text-fg-muted">{{ line }}</p>
      </div>
    </div>
    <div v-if="waiting" class="flex flex-wrap justify-end gap-2">
      <Button size="sm" variant="ghost" @click="answer(onDeny)">{{ l.deny }}</Button>
      <Button v-if="allowAlways" size="sm" variant="secondary" @click="answer(() => emit('allow', 'always'))">{{ l.always }}</Button>
      <Button size="sm" @click="answer(() => emit('allow', 'once'))">{{ l.once }}</Button>
    </div>
  </div>
</template>
