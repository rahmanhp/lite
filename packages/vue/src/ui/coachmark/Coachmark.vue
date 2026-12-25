<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { type CoachmarkStep, LABELS } from "./coachmark";
import Tour from "./Tour.vue";

/**
 * A short tour of a page: the page goes dark, one element stays lit, and a card next to it says what it is for. The page
 * scrolls to each element by itself.
 */

defineOptions({ inheritAttrs: false });
defineProps<{
  steps: readonly CoachmarkStep[];
  /** `update:open` comes with `false` when people finish the tour or leave it. */
  open: boolean;
  /** The step to show, from 0. */
  step?: number;
  labels?: Partial<typeof LABELS>;
  class?: HTMLAttributes["class"];
}>();
const emit = defineEmits<{
  "update:open": [open: boolean];
  "update:step": [step: number];
  /** Only when people reach the end. */
  complete: [];
}>();
</script>

<template>
  <!-- A closed tour is not on the page at all, so each start begins at the first step. -->
  <Tour
    v-if="open && steps.length > 0"
    :steps="steps"
    :step="step"
    :labels="labels"
    :class="$props.class"
    @update:open="emit('update:open', $event)"
    @update:step="emit('update:step', $event)"
    @complete="emit('complete')"
  />
</template>
