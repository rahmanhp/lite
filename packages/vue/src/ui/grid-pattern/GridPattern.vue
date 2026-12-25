<script setup lang="ts">
import { type CSSProperties, type HTMLAttributes, type SVGAttributes, useId } from "vue";
import { cn } from "@/lib/cn";
import { type Fade, fadeMask } from "../fade-mask";

/** A grid of thin lines behind something. Its box needs `relative`; give the content on top `relative` too. */

interface Props extends /* @vue-ignore */ Omit<SVGAttributes, "style"> {
  style?: CSSProperties;
  class?: HTMLAttributes["class"];
  /** The side of a square, in px. */
  size?: number;
  /** Broken lines. */
  dashed?: boolean;
  /** Squares to fill, as [column, row] from the top left. */
  squares?: readonly (readonly [number, number])[];
  /** Lets the filled squares come and go, one after the other. */
  pulse?: boolean;
  fade?: Fade;
}
const { style, class: className, size = 40, dashed = false, squares = [], pulse = false, fade = "edges" } = defineProps<Props>();

const id = useId();
</script>

<template>
  <svg
    aria-hidden="true"
    data-slot="grid-pattern"
    :class="cn('pointer-events-none absolute inset-0 size-full stroke-line', className)"
    :style="{ maskImage: fadeMask(fade), ...style }"
  >
    <defs>
      <pattern :id="id" :width="size" :height="size" patternUnits="userSpaceOnUse" :x="-0.5" :y="-0.5">
        <path :d="`M.5 ${size}V.5H${size}`" fill="none" :stroke-dasharray="dashed ? '4 4' : undefined"></path>
      </pattern>
    </defs>
    <rect width="100%" height="100%" :stroke-width="0" :fill="`url(#${id})`"></rect>
    <rect
      v-for="([column, row], i) in squares"
      :key="`${column}-${row}`"
      :x="column * size + 0.5"
      :y="row * size + 0.5"
      :width="size - 1"
      :height="size - 1"
      :stroke-width="0"
      :class="cn('fill-link/12', pulse && 'animate-pulse')"
      :style="pulse ? { animationDuration: '4s', animationDelay: `${-((i * 1.3) % 4)}s` } : undefined"
    ></rect>
  </svg>
</template>
