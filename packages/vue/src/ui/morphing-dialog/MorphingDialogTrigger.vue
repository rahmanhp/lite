<script setup lang="ts">
import { motion } from "motion-v";
import { DialogTrigger } from "reka-ui";
import { type HTMLAttributes, inject, ref } from "vue";
import { cn } from "@/lib/cn";
import { Morph, RADIUS } from "./morphing-dialog";

/** The card on the page. The whole card is a button. */

defineOptions({ inheritAttrs: false });
const { class: className } = defineProps<{
  class?: HTMLAttributes["class"];
}>();

const context = inject(Morph, ref({ id: "", open: false }));
</script>

<template>
  <DialogTrigger as-child>
    <motion.button
      type="button"
      data-slot="morphing-dialog-trigger"
      :layout-id="`${context.id}-card`"
      :style="RADIUS"
      :class="
        cn(
          'cursor-pointer overflow-hidden border border-line bg-bg text-left text-fg shadow-sm transition-shadow hover:shadow-md',
          className,
        )
      "
      v-bind="$attrs"
    >
      <slot />
    </motion.button>
  </DialogTrigger>
</template>
