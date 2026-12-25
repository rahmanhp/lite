<script setup lang="ts">
import { motion } from "motion-v";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** What only the dialog has: it fades in once the dialog is open. */

const { class: className } = defineProps<{
  class?: HTMLAttributes["class"];
}>();
</script>

<template>
  <motion.div
    data-slot="morphing-dialog-body"
    :initial="{ opacity: 0, y: 8 }"
    :animate="{ opacity: 1, y: 0, transition: { delay: 0.12, duration: 0.25 } }"
    :exit="{ opacity: 0, transition: { duration: 0.1 } }"
    :class="cn('text-small text-fg-muted', className)"
  >
    <slot />
  </motion.div>
</template>
