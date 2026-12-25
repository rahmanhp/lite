<script setup lang="ts">
import type { CSSProperties, HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import type { TextTag } from "../effect-utils";

/** Text with a band of light that passes over it, for something that is being worked on. */

const {
  style,
  class: className,
  as: Tag = "span",
  duration = 2.4,
} = defineProps<{
  style?: CSSProperties;
  class?: HTMLAttributes["class"];
  as?: Exclude<TextTag, "div">;
  /** Seconds for one pass of the light. */
  duration?: number;
}>();
</script>

<template>
  <component
    :is="Tag"
    data-slot="text-shimmer"
    :class="cn('-mb-[0.15em] animate-shimmer bg-shimmer pb-[0.15em]', className)"
    :style="{ animationDuration: `${duration}s`, ...style }"
  >
    <slot />
  </component>
</template>
