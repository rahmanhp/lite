<script setup lang="ts">
import { DialogOverlay, type DialogOverlayProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** Figma Material/Scrim: `material-scrim` behind every modal, with no blur (blur is only for sticky bars). */

interface Props extends /* @vue-ignore */ DialogOverlayProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <DialogOverlay
    data-slot="dialog-overlay"
    :class="cn('fixed inset-0 z-50 bg-material-scrim data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out', className)"
  >
    <slot />
  </DialogOverlay>
</template>
