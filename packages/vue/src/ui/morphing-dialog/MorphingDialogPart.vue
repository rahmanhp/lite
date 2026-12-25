<script setup lang="ts">
import { motion } from "motion-v";
import { inject, ref } from "vue";
import { Morph } from "./morphing-dialog";

/** A part that is in both the card and the dialog, such as the picture: give it the same `name` in both. */

const { name } = defineProps<{
  name: string;
}>();

const context = inject(Morph, ref({ id: "", open: false }));
</script>

<template>
  <motion.div :layout-id="`${context.id}-${name}`" data-slot="morphing-dialog-part">
    <slot />
  </motion.div>
</template>
