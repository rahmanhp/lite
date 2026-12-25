<script setup lang="ts">
import { type HTMLAttributes, useSlots } from "vue";
import { childrenOf } from "@/lib/children";
import { cn } from "@/lib/cn";
import { RenderNode } from "../render-node";

/** Figma `Web / Stepper`: steps joined by 1px `line` connectors, Horizontal or Vertical. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  orientation?: "horizontal" | "vertical";
}
const { class: className, orientation = "horizontal" } = defineProps<Props>();
const slots = useSlots();

const steps = () => childrenOf(slots.default);
</script>

<template>
  <ol
    data-slot="stepper"
    :data-orientation="orientation"
    :class="cn('flex', orientation === 'horizontal' ? 'flex-wrap items-center gap-3' : 'flex-col gap-2', className)"
  >
    <template v-for="(step, i) in steps()" :key="i">
      <li
        v-if="i > 0"
        role="presentation"
        aria-hidden="true"
        :class="cn('bg-line', orientation === 'horizontal' ? 'h-px w-10' : 'ml-3 h-4 w-px')"
      ></li>
      <RenderNode :node="step" />
    </template>
  </ol>
</template>
