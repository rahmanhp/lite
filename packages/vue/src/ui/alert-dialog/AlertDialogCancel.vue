<script setup lang="ts">
import { AlertDialogCancel, type AlertDialogCancelProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { buttonVariants } from "../button";

interface Props extends /* @vue-ignore */ AlertDialogCancelProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <AlertDialogCancel :class="cn(buttonVariants({ variant: 'secondary', size: 'sm' }), className)">
    <slot />
  </AlertDialogCancel>
</template>
