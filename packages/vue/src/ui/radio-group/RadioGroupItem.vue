<script setup lang="ts">
import { RadioGroupIndicator, RadioGroupItem, type RadioGroupItemProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { radioVariants } from "./radio-group";

interface Props extends /* @vue-ignore */ RadioGroupItemProps {
  class?: HTMLAttributes["class"];
  size?: "sm" | "md" | "lg";
}
const { class: className, size } = defineProps<Props>();
</script>

<template>
  <RadioGroupItem data-slot="radio-group-item" :class="cn(radioVariants({ size }), className)">
    <RadioGroupIndicator class="rounded-full bg-primary-fg" />
  </RadioGroupItem>
</template>
