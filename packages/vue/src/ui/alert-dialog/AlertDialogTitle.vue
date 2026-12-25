<script setup lang="ts">
import { AlertDialogTitle, type AlertDialogTitleProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ AlertDialogTitleProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <AlertDialogTitle :class="cn('text-h4', className)">
    <slot />
  </AlertDialogTitle>
</template>
