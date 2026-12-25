<script setup lang="ts">
import { DropdownMenuLabel, type DropdownMenuLabelProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { menuLabel } from "../overlay-styles";

interface Props extends /* @vue-ignore */ DropdownMenuLabelProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <DropdownMenuLabel :class="cn(menuLabel, className)">
    <slot />
  </DropdownMenuLabel>
</template>
