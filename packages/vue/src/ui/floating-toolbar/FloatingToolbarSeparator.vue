<script setup lang="ts">
import { ToolbarSeparator, type ToolbarSeparatorProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ ToolbarSeparatorProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <ToolbarSeparator aria-orientation="vertical" :class="cn('mx-1 h-5 w-px shrink-0 bg-line', className)">
    <slot />
  </ToolbarSeparator>
</template>
