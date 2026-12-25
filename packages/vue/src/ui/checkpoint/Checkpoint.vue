<script setup lang="ts">
import { ArrowCounterClockwiseStrokeIcon, BookmarkStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, ref, useTemplateRef, watch } from "vue";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { LABELS } from "./checkpoint";

/**
 * A saved point in a conversation: a line across the page with a name, a time and Restore. Restore asks once in the
 * same place, because it takes later work away. Escape or Cancel goes back.
 */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "title"> {
  class?: HTMLAttributes["class"];
  /** What was saved, such as "Before the new header". */
  title: string;
  /** When it was saved, or what changed since, such as "9:41". */
  details?: string;
  /** Shows Restore when set. Called after the question is answered with yes. */
  onRestore?: () => void;
  /** This is where the conversation is now, after going back to it. */
  restored?: boolean;
  /** What is lost, asked before going back. */
  warning?: string;
  labels?: Partial<typeof LABELS>;
}
const { class: className, title, details, onRestore, restored = false, warning, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const asking = ref(false);
const root = useTemplateRef<HTMLDivElement>("root");
let moved: "cancel" | "restore" | "root" | null = null;
// The buttons change places: the focus goes to the safe answer, then back to Restore, or to the line when it is gone.
watch(
  [asking, () => restored],
  () => {
    if (!moved) return;
    const target = moved === "root" ? null : root.value?.querySelector<HTMLElement>(`[data-action=${moved}]`);
    moved = null;
    (target ?? root.value)?.focus({ preventScroll: true });
  },
  { flush: "post" },
);
const ask = (next: boolean) => {
  moved = next ? "cancel" : "restore";
  asking.value = next;
};
const line = "h-px min-w-4 flex-1 bg-line";

function onDivKeydown(event: KeyboardEvent) {
  if (event.key !== "Escape" || !asking.value) return;
  event.stopPropagation();
  ask(false);
}

function onButtonClick() {
  moved = "root";
  asking.value = false;
  onRestore?.();
}
</script>

<template>
  <div
    ref="root"
    data-slot="checkpoint"
    :data-restored="restored || undefined"
    role="group"
    :aria-label="title"
    :tabindex="-1"
    @keydown="onDivKeydown"
    :class="cn('flex w-full flex-col items-center gap-2 rounded-md text-left', className)"
  >
    <div class="flex w-full items-center gap-3">
      <span aria-hidden="true" :class="line"></span>
      <span class="flex min-w-0 items-center gap-2 text-caption">
        <BookmarkStrokeIcon aria-hidden="true" :class="cn('size-4 shrink-0', restored ? 'text-link' : 'text-fg-muted')" />
        <span class="truncate font-medium text-fg">{{ title }}</span>
        <span v-if="details || $slots.details" class="shrink-0 text-fg-muted">
          <slot name="details">{{ details }}</slot>
        </span>
      </span>
      <span
        v-if="restored"
        class="shrink-0 animate-spring-in rounded-full bg-primary-subtle px-2 py-0.5 text-caption font-medium text-link"
        >{{ l.restored }}</span
      ><Button
        v-else-if="onRestore && !asking"
        size="sm"
        variant="ghost"
        data-action="restore"
        @click="ask(true)"
        class="px-2 text-caption"
      >
        <ArrowCounterClockwiseStrokeIcon aria-hidden="true" />{{ l.restore }}</Button
      >
      <span aria-hidden="true" :class="line"></span>
    </div>
    <div
      v-if="asking && !restored"
      class="flex max-w-full animate-spring-in flex-wrap items-center justify-end gap-x-4 gap-y-2 rounded-lg border border-line bg-bg py-2 pr-2 pl-4 shadow-md"
    >
      <span class="mr-auto flex flex-col">
        <span class="text-small font-medium text-fg">{{ l.question }}</span>
        <span v-if="warning || $slots.warning" class="text-caption text-fg-muted">
          <slot name="warning">{{ warning }}</slot>
        </span>
      </span>
      <span class="flex gap-2">
        <Button size="sm" variant="ghost" data-action="cancel" @click="ask(false)">{{ l.cancel }}</Button>
        <Button size="sm" @click="onButtonClick">{{ l.confirm }}</Button>
      </span>
    </div>
    <span role="status" class="sr-only">{{ restored ? `${title}, ${l.restored}` : "" }}</span>
  </div>
</template>
