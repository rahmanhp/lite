<script setup lang="ts">
import { ArrowClockwiseStrokeIcon, CheckStrokeIcon, CopyStrokeIcon, ThumbDownStrokeIcon, ThumbUpStrokeIcon } from "@liteds/icons-vue";
import { ToolbarRoot, type ToolbarRootProps } from "reka-ui";
import { computed, type HTMLAttributes, ref, watchPostEffect } from "vue";
import { cn } from "@/lib/cn";
import { TooltipProvider } from "../tooltip";
import Action from "./Action.vue";
import { LABELS, type MessageRating } from "./message-actions";

/**
 * Figma `Web / Message Actions`: copy, rate or retry a reply. 32px ghost buttons in a toolbar: Tab reaches the row
 * once and the arrow keys move inside it. The chosen rating is `link` on `primary-subtle`.
 */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ ToolbarRootProps {
  class?: HTMLAttributes["class"];
  /** What Copy puts on the clipboard. Shows Copy when set. */
  text?: string;
  rating?: MessageRating;
  /** Shows Good and Bad when set. A second press on the chosen one gives `null`. */
  "onUpdate:rating"?: (rating: MessageRating) => void;
  /** Shows Try again when set. */
  onRetry?: () => void;
  labels?: Partial<typeof LABELS>;
}
const { class: className, text, rating = null, "onUpdate:rating": onRatingChange, onRetry, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const copied = ref(false);
watchPostEffect((onCleanup) => {
  if (!copied.value) return;
  const timer = setTimeout(() => (copied.value = false), 2000);
  onCleanup(() => clearTimeout(timer));
});

const copy = async () => {
  try {
    await navigator.clipboard.writeText(text ?? "");
    copied.value = true;
  } catch {
    // The browser refused the clipboard: say nothing rather than a false "Copied".
  }
};
const chosen = "bg-primary-subtle text-link hover:bg-primary-subtle hover:text-link";
</script>

<template>
  <TooltipProvider>
    <ToolbarRoot
      data-slot="message-actions"
      :aria-label="l.actions"
      :class="cn('flex w-fit items-center gap-0.5', className)"
      v-bind="$attrs"
    >
      <Action
        v-if="text !== undefined"
        :label="copied ? l.copied : l.copy"
        :hold="copied"
        @click="copy"
        :class="cn(copied && 'text-success hover:text-success')"
      >
        <CheckStrokeIcon v-if="copied" />
        <CopyStrokeIcon v-else />
      </Action>
      <template v-if="onRatingChange">
        <Action
          :label="l.good"
          :aria-pressed="rating === 'good'"
          @click="onRatingChange(rating === 'good' ? null : 'good')"
          :class="cn(rating === 'good' && chosen)"
        >
          <ThumbUpStrokeIcon />
        </Action>
        <Action
          :label="l.bad"
          :aria-pressed="rating === 'bad'"
          @click="onRatingChange(rating === 'bad' ? null : 'bad')"
          :class="cn(rating === 'bad' && chosen)"
        >
          <ThumbDownStrokeIcon />
        </Action>
      </template>
      <Action v-if="onRetry" :label="l.retry" @click="onRetry">
        <ArrowClockwiseStrokeIcon />
      </Action>
      <slot />
      <span role="status" class="sr-only">{{ copied ? l.copied : "" }}</span>
    </ToolbarRoot>
  </TooltipProvider>
</template>
