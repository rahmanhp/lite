<script setup lang="ts">
import { ToastDescription, type ToastDescriptionProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ ToastDescriptionProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <ToastDescription :class="cn('text-small text-fg-muted', className)">
    <slot />
  </ToastDescription>
</template>
