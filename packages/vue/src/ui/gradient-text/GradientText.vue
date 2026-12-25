<script setup lang="ts">
import type { CSSProperties, HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import type { TextTag } from "../effect-utils";
import { gradientTextVariants } from "./gradient-text";

/** Text in a gradient of two Lite colors, for one word or line in a large heading. */

const {
  style,
  class: className,
  animate,
  tone,
  as: Tag = "span",
  duration = 8,
} = defineProps<{
  style?: CSSProperties;
  class?: HTMLAttributes["class"];
  animate?: boolean;
  tone?: "fade" | "brand" | "cool" | "warm";
  as?: Exclude<TextTag, "div">;
  /** Seconds for the colors to move there and back. */
  duration?: number;
}>();
</script>

<template>
  <component
    :is="Tag"
    data-slot="gradient-text"
    :class="cn(gradientTextVariants({ tone, animate }), className)"
    :style="{ '--effect-duration': `${duration}s`, ...style }"
  >
    <slot />
  </component>
</template>
