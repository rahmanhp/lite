<script setup lang="ts">
import { AlertDialogContent, type AlertDialogContentProps, AlertDialogOverlay, AlertDialogPortal } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { dialogVariants } from "../dialog";

/** Figma `Web / Alert Dialog`: a 400px dialog that needs an answer; no close button, Esc cancels. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ AlertDialogContentProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <AlertDialogPortal>
    <AlertDialogOverlay
      class="fixed inset-0 z-50 bg-material-scrim data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out"
    />
    <AlertDialogContent data-slot="alert-dialog-content" :class="cn(dialogVariants({ size: 'sm' }), 'gap-3', className)" v-bind="$attrs">
      <slot />
    </AlertDialogContent>
  </AlertDialogPortal>
</template>
