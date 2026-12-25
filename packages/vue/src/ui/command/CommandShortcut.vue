<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <span aria-hidden="true" :class="cn('ml-auto pl-4 text-caption text-fg-muted', className)">
    <slot />
  </span>
</template>
