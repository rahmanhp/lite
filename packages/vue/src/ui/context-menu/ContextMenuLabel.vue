<script setup lang="ts">
import { ContextMenuLabel, type ContextMenuLabelProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { menuLabel } from "../overlay-styles";

interface Props extends /* @vue-ignore */ ContextMenuLabelProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <ContextMenuLabel :class="cn(menuLabel, className)">
    <slot />
  </ContextMenuLabel>
</template>
