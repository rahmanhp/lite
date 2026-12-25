<script setup lang="ts">
import { AlertDialogDescription, type AlertDialogDescriptionProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ AlertDialogDescriptionProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <AlertDialogDescription :class="cn('text-small text-fg-muted', className)">
    <slot />
  </AlertDialogDescription>
</template>
