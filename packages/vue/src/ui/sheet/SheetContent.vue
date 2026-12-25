<script setup lang="ts">
import { CancelStrokeIcon } from "@liteds/icons-vue";
import { DialogClose, DialogContent, type DialogContentProps, DialogPortal } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { DialogOverlay } from "../dialog";
import { iconButtonVariants } from "../icon-button";
import { sheetVariants } from "./sheet";

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ DialogContentProps {
  class?: HTMLAttributes["class"];
  side?: "bottom" | "right";
  /** Accessible name of the close (×) button; leave out to hide the button. */
  closeLabel?: string;
}
const { class: className, side, closeLabel } = defineProps<Props>();
</script>

<template>
  <DialogPortal>
    <DialogOverlay />
    <DialogContent data-slot="sheet-content" :class="cn(sheetVariants({ side }), className)" v-bind="$attrs">
      <div v-if="side === 'bottom'" aria-hidden="true" class="mx-auto h-1 w-10 shrink-0 rounded-full bg-line-strong"></div>
      <slot />
      <DialogClose
        v-if="closeLabel"
        :aria-label="closeLabel"
        :class="cn(iconButtonVariants({ variant: 'ghost', size: 'sm' }), 'absolute right-6', side === 'bottom' ? 'top-7' : 'top-6')"
      >
        <CancelStrokeIcon aria-hidden="true" />
      </DialogClose>
    </DialogContent>
  </DialogPortal>
</template>
