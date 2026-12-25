<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** The square stage of the orbits. Put one or more OrbitRing in it. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** What stands in the middle, such as a logo. */
  center?: string;
}
const { class: className, center } = defineProps<Props>();
</script>

<template>
  <div
    data-slot="orbiting-circles"
    :class="cn('@container relative flex aspect-square w-full max-w-96 items-center justify-center', className)"
  >
    <slot />
    <div v-if="center || $slots.center" class="relative">
      <slot name="center">{{ center }}</slot>
    </div>
  </div>
</template>
