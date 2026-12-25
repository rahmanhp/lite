<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <h3 data-slot="empty-state-title" :class="cn('text-h5 text-fg', className)">
    <slot />
  </h3>
</template>
