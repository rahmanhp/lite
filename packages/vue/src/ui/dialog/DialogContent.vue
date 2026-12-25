<script setup lang="ts">
import { CancelStrokeIcon } from "@liteds/icons-vue";
import { DialogClose, DialogContent, type DialogContentProps, DialogPortal } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { iconButtonVariants } from "../icon-button";
import { dialogVariants } from "./dialog";
import DialogOverlay from "./DialogOverlay.vue";

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ DialogContentProps {
  class?: HTMLAttributes["class"];
  size?: "sm" | "md" | "lg";
  /** Accessible name of the close (×) button; leave out to hide the button. */
  closeLabel?: string;
}
const { class: className, size, closeLabel } = defineProps<Props>();
</script>

<template>
  <DialogPortal>
    <DialogOverlay />
    <DialogContent data-slot="dialog-content" :class="cn(dialogVariants({ size }), className)" v-bind="$attrs">
      <slot />
      <DialogClose
        v-if="closeLabel"
        :aria-label="closeLabel"
        :class="cn(iconButtonVariants({ variant: 'ghost', size: 'sm' }), 'absolute top-6 right-6')"
      >
        <CancelStrokeIcon aria-hidden="true" />
      </DialogClose>
    </DialogContent>
  </DialogPortal>
</template>
