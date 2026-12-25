<script setup lang="ts">
import { computed, type CSSProperties, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** Light that runs around the border of the box it is in. The box needs `relative` and its own rounded corners. */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "style"> {
  style?: CSSProperties;
  class?: HTMLAttributes["class"];
  /** Seconds for one round. */
  duration?: number;
  /** How thick the light is, in px. */
  width?: number;
  /** How much of the border it covers, from 0 to 1. */
  length?: number;
  /** Seconds it is ahead, for a second beam in the same box. */
  offset?: number;
  reverse?: boolean;
}
const { style, class: className, duration = 6, width = 1.5, length = 0.25, offset = 0, reverse = false } = defineProps<Props>();

const start = computed(() => Math.round((1 - length) * 100));
</script>

<template>
  <span
    aria-hidden="true"
    data-slot="border-beam"
    :class="cn('pointer-events-none absolute -inset-px animate-border-beam rounded-[inherit] text-link', className)"
    :style="{
      '--effect-duration': `${duration}s`,
      animationDelay: `${-offset}s`,
      animationDirection: reverse ? 'reverse' : undefined,
      padding: `${width}px`,
      backgroundImage: `conic-gradient(from var(--liteds-angle), transparent ${start}%, currentColor ${reverse ? start + 2 : 98}%, transparent)`,
      mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
      ...style,
    }"
  ></span>
</template>
