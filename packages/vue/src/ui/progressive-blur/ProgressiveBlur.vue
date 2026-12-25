<script setup lang="ts">
import { computed, type CSSProperties, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { LAYERS, SIDES } from "./progressive-blur";

/** A blur that grows towards one edge, over a picture or a list that scrolls on. Its box needs `relative`. */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "style"> {
  style?: CSSProperties;
  class?: HTMLAttributes["class"];
  /** The edge where the blur is strongest. */
  side?: keyof typeof SIDES;
  /** How far it reaches in, as a CSS length. */
  size?: string;
  /** The strongest blur, in px. */
  strength?: number;
}
const { style, class: className, side = "bottom", size = "6rem", strength = 16 } = defineProps<Props>();

const across = computed(() => side === "left" || side === "right");
</script>

<template>
  <div
    aria-hidden="true"
    data-slot="progressive-blur"
    :class="cn('pointer-events-none absolute', SIDES[side], className)"
    :style="{ [across ? 'width' : 'height']: size, ...style }"
  >
    <span
      v-for="(_, i) in LAYERS"
      :key="i"
      class="absolute inset-0"
      :style="{
        backdropFilter: `blur(${strength / 2 ** (LAYERS - 1 - i)}px)`,
        WebkitBackdropFilter: `blur(${strength / 2 ** (LAYERS - 1 - i)}px)`,
        maskImage: `linear-gradient(to ${side}, transparent ${[(i * 100) / (LAYERS + 1), ((i + 2) * 100) / (LAYERS + 1)][0]}%, #000 ${[(i * 100) / (LAYERS + 1), ((i + 2) * 100) / (LAYERS + 1)][1]}%)`,
      }"
    ></span>
  </div>
</template>
