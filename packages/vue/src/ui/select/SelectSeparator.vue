<script setup lang="ts">
import { SelectSeparator, type SelectSeparatorProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { menuSeparator } from "../overlay-styles";

interface Props extends /* @vue-ignore */ SelectSeparatorProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <SelectSeparator :class="cn(menuSeparator, className)">
    <slot />
  </SelectSeparator>
</template>
