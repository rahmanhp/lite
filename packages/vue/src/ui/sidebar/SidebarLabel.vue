<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** Wraps an item's text so it hides visually (not from screen readers) when the sidebar is collapsed. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <span data-slot="sidebar-label" :class="cn('truncate group-data-[collapsed]/sidebar:sr-only', className)">
    <slot />
  </span>
</template>
