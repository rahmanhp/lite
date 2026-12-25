<script setup lang="ts">
import { MotionConfig } from "motion-v";
import { DialogRoot } from "reka-ui";
import { computed, provide, useId } from "vue";
import { useControlled } from "../input-utils";
import { Morph } from "./morphing-dialog";

/**
 * A card that grows into a dialog and shrinks back into its place. Put a MorphingDialogTrigger and a
 * MorphingDialogContent in it; the parts with the same `name` in both move from one to the other.
 */

const { open = undefined } = defineProps<{
  open?: boolean;
}>();
const emit = defineEmits<{
  "update:open": [open: boolean];
}>();

const shown = useControlled(
  () => open,
  false,
  (next) => emit("update:open", next),
);
const id = useId();
provide(
  Morph,
  computed(() => ({ id, open: shown.value })),
);
</script>

<template>
  <MotionConfig reduced-motion="user" :transition="{ type: 'spring', stiffness: 380, damping: 36 }">
    <DialogRoot v-model:open="shown">
      <slot />
    </DialogRoot>
  </MotionConfig>
</template>
