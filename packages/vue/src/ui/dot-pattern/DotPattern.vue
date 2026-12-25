<script setup lang="ts">
import { computed, type CSSProperties, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { type Fade, fadeMask } from "../fade-mask";
import { dots } from "./dot-pattern";

/** A field of dots behind something. Its box needs `relative`; give the content on top `relative` too. */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "style"> {
  style?: CSSProperties;
  class?: HTMLAttributes["class"];
  /** From one dot to the next, in px. */
  gap?: number;
  /** How wide a dot is, in px. */
  size?: number;
  fade?: Fade;
  /** A band of light that passes over the dots. */
  shine?: boolean;
}
const { style, class: className, gap = 16, size = 2, fade = "edges", shine = false } = defineProps<Props>();

const place = computed(() => ({ backgroundSize: `${gap}px ${gap}px`, backgroundPosition: "center" }));
</script>

<template>
  <div
    aria-hidden="true"
    data-slot="dot-pattern"
    :class="cn('pointer-events-none absolute inset-0 text-line-strong', className)"
    :style="{ maskImage: fadeMask(fade), ...style }"
  >
    <div class="absolute inset-0" :style="{ ...place, backgroundImage: dots('currentColor', size) }"></div>
    <div
      v-if="shine"
      class="absolute inset-0 animate-dots motion-reduce:hidden"
      :style="{
        ...place,
        backgroundImage: dots('var(--color-link)', size),
        maskImage: 'linear-gradient(100deg, transparent 35%, #000 50%, transparent 65%)',
        maskSize: '200% 100%',
        animationDuration: '5s',
      }"
    ></div>
  </div>
</template>
