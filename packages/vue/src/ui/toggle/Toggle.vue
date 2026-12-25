<script setup lang="ts">
import { Toggle, type ToggleProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { toggleVariants } from "./toggle";

interface Props extends /* @vue-ignore */ ToggleProps {
  class?: HTMLAttributes["class"];
  size?: "sm" | "md" | "lg";
}
const { class: className, size } = defineProps<Props>();
</script>

<template>
  <Toggle data-slot="toggle" :class="cn(toggleVariants({ size }), className)">
    <slot />
  </Toggle>
</template>
