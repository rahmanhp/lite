<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** A thin line between two groups of items. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <li aria-hidden="true" :class="cn('mx-1 h-8 w-px shrink-0 self-center bg-line', className)">
    <slot />
  </li>
</template>
