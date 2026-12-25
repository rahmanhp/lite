<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue";
import { isFilled, isText } from "@/lib/children";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import AssistantMark from "./AssistantMark.vue";
import { LABELS } from "./message";

/**
 * Figma `Web / Message`: one turn. People get a bubble (`muted`, radius xl, 80% wide at most) at the end side; the
 * assistant gets the full width, because replies are long and can hold lists, tables and code.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** Who is speaking. */
  from?: "user" | "assistant";
  /** `writing` shows a round cursor, `error` shows what went wrong and Try again. */
  status?: "done" | "writing" | "error";
  /** Row under a finished reply, such as Message Actions. */
  actions?: string;
  /** What went wrong, in words. */
  error?: string;
  /** Shows Try again after an error. */
  onRetry?: () => void;
  /** Replaces the mark of the assistant, such as an Avatar. */
  mark?: string;
  labels?: Partial<typeof LABELS>;
}
const { class: className, from = "assistant", status = "done", actions, error, onRetry, mark, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const writing = computed(() => status === "writing");
</script>

<template>
  <div
    v-if="from === 'user'"
    data-slot="message"
    data-from="user"
    :class="cn('flex w-full animate-message-in justify-end motion-reduce:animate-none', className)"
  >
    <div class="max-w-4/5 rounded-xl bg-muted px-3 py-2 text-small wrap-anywhere whitespace-pre-wrap text-fg">
      <span class="sr-only">{{ l.user }}:</span>
      <slot />
    </div>
  </div>
  <div
    v-else
    data-slot="message"
    data-from="assistant"
    :data-status="status"
    :aria-busy="writing || undefined"
    :class="cn('flex w-full animate-message-in gap-3 motion-reduce:animate-none', className)"
  >
    <slot name="mark">
      <template v-if="mark">{{ mark }}</template>
      <AssistantMark v-else />
    </slot>
    <div class="flex min-w-0 flex-1 flex-col gap-2 pt-1">
      <span class="sr-only">{{ l.assistant }}:</span>
      <div
        v-if="isFilled($slots.default)"
        :class="
          cn(
            'flex flex-col gap-3 text-small wrap-anywhere text-fg',
            isText($slots.default) && 'whitespace-pre-wrap',
            // The cursor follows the last line: after the text, or at the end of the last block.
            writing &&
              '*:last:after:ml-1.5 *:last:after:inline-block *:last:after:size-2 *:last:after:animate-pulse *:last:after:rounded-full *:last:after:bg-fg *:last:after:content-[\'\'] motion-reduce:*:last:after:animate-none',
          )
        "
      >
        <p v-if="isText($slots.default)">
          <slot />
        </p>
        <slot v-else />
      </div>
      <template v-if="status === 'error'">
        <p role="alert" class="text-small text-fg">
          <slot name="error">
            <template v-if="error">{{ error }}</template>
            <template v-else>{{ l.error }}</template>
          </slot>
        </p>
        <Button v-if="onRetry" size="sm" variant="secondary" class="w-fit" @click="onRetry">{{ l.retry }}</Button>
      </template>
      <slot v-if="status === 'done'" name="actions">{{ actions }}</slot>
    </div>
  </div>
</template>
