<script setup lang="ts">
import { CancelStrokeIcon } from "@liteds/icons-vue";
import { AnimatePresence, motion } from "motion-v";
import { DialogClose, DialogContent, DialogOverlay, DialogPortal } from "reka-ui";
import { type HTMLAttributes, inject, ref } from "vue";
import { cn } from "@/lib/cn";
import { iconButtonVariants } from "../icon-button";
import { Morph, RADIUS } from "./morphing-dialog";

/** The dialog the card turns into. It needs a MorphingDialogTitle. */

defineOptions({ inheritAttrs: false });
const { class: className, closeLabel = "Close" } = defineProps<{
  class?: HTMLAttributes["class"];
  /** Names the × button. */
  closeLabel?: string;
}>();

const context = inject(Morph, ref({ id: "", open: false }));
</script>

<template>
  <DialogPortal force-mount>
    <AnimatePresence>
      <DialogOverlay v-if="context.open" key="overlay" force-mount as-child>
        <motion.div
          class="fixed inset-0 z-50 bg-material-scrim"
          :initial="{ opacity: 0 }"
          :animate="{ opacity: 1 }"
          :exit="{ opacity: 0 }"
          :transition="{ duration: 0.2 }"
        />
      </DialogOverlay>
      <div v-if="context.open" key="dialog" class="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
        <DialogContent force-mount as-child :aria-describedby="undefined">
          <motion.div
            data-slot="morphing-dialog-content"
            :layout-id="`${context.id}-card`"
            :style="RADIUS"
            :class="
              cn(
                'pointer-events-auto relative flex max-h-full w-full max-w-120 flex-col overflow-y-auto border border-line bg-bg text-fg shadow-lg outline-none',
                className,
              )
            "
            v-bind="$attrs"
          >
            <slot />
            <DialogClose
              :aria-label="closeLabel"
              :class="cn(iconButtonVariants({ variant: 'secondary', size: 'sm' }), 'absolute top-3 right-3 rounded-full')"
            >
              <CancelStrokeIcon aria-hidden="true" />
            </DialogClose>
          </motion.div>
        </DialogContent>
      </div>
    </AnimatePresence>
  </DialogPortal>
</template>
