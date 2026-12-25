<script setup lang="ts">
import { motion } from "motion-v";
import { DialogTitle, type DialogTitleProps } from "reka-ui";
import { type HTMLAttributes, inject, ref } from "vue";
import { cn } from "@/lib/cn";
import { Morph } from "./morphing-dialog";

/** The title in the dialog. It names the dialog, and grows out of the MorphingDialogPart called "title" in the card. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ DialogTitleProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();

const context = inject(Morph, ref({ id: "", open: false }));
</script>

<template>
  <motion.div :layout-id="`${context.id}-title`" class="w-fit">
    <DialogTitle data-slot="morphing-dialog-title" :class="cn('text-h4', className)" v-bind="$attrs">
      <slot />
    </DialogTitle>
  </motion.div>
</template>
