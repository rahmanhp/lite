<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import Flow from "./Flow.vue";
import { LABELS, STYLES, type WorkflowLink, type WorkflowStep } from "./workflow-canvas";

/**
 * The steps of an automation and how they connect. Steps are laid out by themselves, or stay where you put them; the
 * line into a running step moves, and finished lines turn green. Drag to look around, pinch to zoom. It fills the
 * height of its parent. Built on Vue Flow.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  steps: WorkflowStep[];
  links: WorkflowLink[];
  direction?: "right" | "down";
  /** Id of the chosen step. */
  modelValue?: string;
  "onUpdate:modelValue"?: (id: string) => void;
  /** Lets people drag the steps. Called with the new place. */
  onStepMove?: (id: string, position: { x: number; y: number }) => void;
  labels?: Partial<typeof LABELS>;
}
const {
  class: className,
  steps,
  links,
  direction = "right",
  modelValue: value,
  "onUpdate:modelValue": onValueChange,
  onStepMove,
  labels,
} = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
</script>

<template>
  <div
    data-slot="workflow-canvas"
    role="group"
    :aria-label="l.canvas"
    :class="cn('h-full min-h-60 w-full overflow-hidden rounded-xl border border-line bg-surface', className)"
  >
    <component :is="'style'">{{ STYLES }}</component>
    <Flow
      :steps="steps"
      :links="links"
      :direction="direction"
      :model-value="value"
      :labels="l"
      :on-step-move="onStepMove"
      v-bind="{ 'onUpdate:modelValue': onValueChange }"
    />
  </div>
</template>
