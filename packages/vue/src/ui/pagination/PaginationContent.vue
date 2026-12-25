<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <ul data-slot="pagination-content" :class="cn('flex flex-wrap items-center gap-1', className)">
    <slot />
  </ul>
</template>
