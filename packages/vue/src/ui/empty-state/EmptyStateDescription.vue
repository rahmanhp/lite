<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <p data-slot="empty-state-description" :class="cn('max-w-70 text-small text-fg-muted', className)">
    <slot />
  </p>
</template>
