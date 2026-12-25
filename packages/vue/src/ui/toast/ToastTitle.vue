<script setup lang="ts">
import { ToastTitle, type ToastTitleProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ ToastTitleProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <ToastTitle :class="cn('text-small font-semibold text-fg', className)">
    <slot />
  </ToastTitle>
</template>
