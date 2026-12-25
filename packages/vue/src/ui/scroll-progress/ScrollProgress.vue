<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { LABELS, useScrollProgress } from "./scroll-progress";

/** A thin line that grows while people read. It sticks to the top; use `className` for another place. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** The area that scrolls. Leave it out for the page. */
  target?: HTMLElement | null;
  labels?: Partial<typeof LABELS>;
}
const { class: className, target, labels } = defineProps<Props>();

const progress = useScrollProgress(() => target);
</script>

<template>
  <div
    data-slot="scroll-progress"
    role="progressbar"
    :aria-label="labels?.progress ?? LABELS.progress"
    :aria-valuemin="0"
    :aria-valuemax="100"
    :aria-valuenow="Math.round(progress * 100)"
    :class="cn('sticky top-0 z-40 h-0.75 w-full overflow-hidden', className)"
  >
    <div class="h-full origin-left bg-primary" :style="{ transform: `scaleX(${progress})` }"></div>
  </div>
</template>
