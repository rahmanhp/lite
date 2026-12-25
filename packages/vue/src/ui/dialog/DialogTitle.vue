<script setup lang="ts">
import { DialogTitle, type DialogTitleProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ DialogTitleProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <DialogTitle data-slot="dialog-title" :class="cn('text-h4', className)">
    <slot />
  </DialogTitle>
</template>
