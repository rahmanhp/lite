<script setup lang="ts">
import { SelectLabel, type SelectLabelProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { menuLabel } from "../overlay-styles";

interface Props extends /* @vue-ignore */ SelectLabelProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <SelectLabel :class="cn(menuLabel, className)">
    <slot />
  </SelectLabel>
</template>
