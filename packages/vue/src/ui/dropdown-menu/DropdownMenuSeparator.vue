<script setup lang="ts">
import { DropdownMenuSeparator, type DropdownMenuSeparatorProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { menuSeparator } from "../overlay-styles";

interface Props extends /* @vue-ignore */ DropdownMenuSeparatorProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <DropdownMenuSeparator :class="cn(menuSeparator, className)">
    <slot />
  </DropdownMenuSeparator>
</template>
