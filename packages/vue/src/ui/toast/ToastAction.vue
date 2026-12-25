<script setup lang="ts">
import { ToastAction, type ToastActionProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { buttonVariants } from "../button";

/** A small Secondary button; `altText` says how to do the same without the toast. */

interface Props extends /* @vue-ignore */ ToastActionProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <ToastAction :class="cn(buttonVariants({ variant: 'secondary', size: 'sm' }), className)">
    <slot />
  </ToastAction>
</template>
