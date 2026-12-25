<script setup lang="ts">
import type { CSSProperties, HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { Button } from "../button";

/** A button with a light that passes over it now and then, for the one main action of a landing page. */

/** Passed on as they are. */
interface Inherited {
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "danger" | "secondary" | "ghost";
}
interface Props extends /* @vue-ignore */ Inherited {
  style?: CSSProperties;
  class?: HTMLAttributes["class"];
  /** Seconds from one pass of the light to the next. */
  duration?: number;
}
const { style, class: className, duration = 4 } = defineProps<Props>();
</script>

<template>
  <Button
    data-slot="shimmer-button"
    :class="cn('relative isolate overflow-hidden', className)"
    :style="{ '--effect-duration': `${duration}s`, ...style }"
  >
    <!-- Under the words, so they stay easy to read. -->
    <span
      aria-hidden="true"
      class="pointer-events-none absolute inset-y-0 left-0 -z-10 w-1/2 animate-sweep bg-linear-100 from-transparent via-current/20 to-transparent motion-reduce:hidden"
    ></span>
    <slot />
  </Button>
</template>
