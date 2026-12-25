<script setup lang="ts">
import { ArrowUpStrokeIcon } from "@liteds/icons-vue";
import { type ButtonHTMLAttributes, computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { LABELS, RADIUS, ROUND, useScrollProgress } from "./scroll-progress";

/** A round button that goes back to the top, with the progress as a ring around it. */

interface Props extends /* @vue-ignore */ Omit<ButtonHTMLAttributes, "onClick"> {
  class?: HTMLAttributes["class"];
  onClick?: (event: MouseEvent) => void;
  target?: HTMLElement | null;
  /** It shows once this share of the way is scrolled, from 0 to 1. */
  showAfter?: number;
  labels?: Partial<typeof LABELS>;
}
const { class: className, onClick, target, showAfter = 0.1, labels } = defineProps<Props>();

const progress = useScrollProgress(() => target);
const shown = computed(() => progress.value > showAfter);

function onButtonClick(event: MouseEvent) {
  onClick?.(event);
  (target ?? window).scrollTo({ top: 0, behavior: "smooth" });
}
</script>

<template>
  <button
    type="button"
    data-slot="scroll-to-top"
    :aria-label="labels?.top ?? LABELS.top"
    :inert="!shown"
    @click="onButtonClick"
    :class="
      cn(
        'relative inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-bg text-fg shadow-md transition-[opacity,scale,visibility,background-color] duration-(--duration-slow) ease-spring-snappy hover:bg-muted',
        !shown && 'invisible scale-75 opacity-0',
        className,
      )
    "
  >
    <svg aria-hidden="true" viewBox="0 0 44 44" fill="none" :stroke-width="2" class="absolute inset-0 size-full -rotate-90">
      <circle :cx="22" :cy="22" :r="RADIUS" class="stroke-line"></circle>
      <circle
        :cx="22"
        :cy="22"
        :r="RADIUS"
        stroke-linecap="round"
        :stroke-dasharray="ROUND"
        :stroke-dashoffset="ROUND * (1 - progress)"
        class="stroke-primary"
      ></circle>
    </svg>
    <ArrowUpStrokeIcon aria-hidden="true" class="size-5" />
  </button>
</template>
