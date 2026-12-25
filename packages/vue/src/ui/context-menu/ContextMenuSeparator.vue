<script setup lang="ts">
import { ContextMenuSeparator, type ContextMenuSeparatorProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { menuSeparator } from "../overlay-styles";

interface Props extends /* @vue-ignore */ ContextMenuSeparatorProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <ContextMenuSeparator :class="cn(menuSeparator, className)">
    <slot />
  </ContextMenuSeparator>
</template>
