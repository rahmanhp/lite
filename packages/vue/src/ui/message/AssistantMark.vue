<script setup lang="ts">
import { SparkleStrokeIcon } from "@liteds/icons-vue";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** Figma `Assistant mark`: a round `primary-subtle` tile with a sparkle. 28px next to a message, 44px in a welcome. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <span
    data-slot="assistant-mark"
    aria-hidden="true"
    :class="cn('flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-link [&_svg]:size-[57%]', className)"
  >
    <slot><SparkleStrokeIcon /></slot>
  </span>
</template>
