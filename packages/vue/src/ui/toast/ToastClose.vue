<script setup lang="ts">
import { CancelStrokeIcon } from "@liteds/icons-vue";
import { ToastClose, type ToastCloseProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** The close (×) button; give it an `aria-label`. */

interface Props extends /* @vue-ignore */ ToastCloseProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <ToastClose
    :class="
      cn(
        'inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-fg-muted hover:bg-muted hover:text-fg [&_svg]:size-4',
        className,
      )
    "
  >
    <CancelStrokeIcon aria-hidden="true" />
  </ToastClose>
</template>
