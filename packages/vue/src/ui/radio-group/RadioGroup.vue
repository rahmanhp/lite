<script setup lang="ts">
import { RadioGroupRoot, type RadioGroupRootProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ RadioGroupRootProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <RadioGroupRoot data-slot="radio-group" :class="cn('grid gap-3', className)">
    <slot />
  </RadioGroupRoot>
</template>
