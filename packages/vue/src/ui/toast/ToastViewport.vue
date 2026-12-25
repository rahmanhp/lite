<script setup lang="ts">
import { ToastViewport, type ToastViewportProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** Where toasts appear: bottom right (full width on mobile), newest on top. Needs a `label` for its region. */

interface Props extends /* @vue-ignore */ ToastViewportProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <ToastViewport
    data-slot="toast-viewport"
    :class="cn('fixed right-0 bottom-0 z-50 m-0 flex w-full list-none flex-col-reverse gap-2 p-4 outline-none sm:max-w-98', className)"
  >
    <slot />
  </ToastViewport>
</template>
