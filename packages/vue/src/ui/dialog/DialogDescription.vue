<script setup lang="ts">
import { DialogDescription, type DialogDescriptionProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ DialogDescriptionProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <DialogDescription data-slot="dialog-description" :class="cn('text-small text-fg-muted', className)">
    <slot />
  </DialogDescription>
</template>
