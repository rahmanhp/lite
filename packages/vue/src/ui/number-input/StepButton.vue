<script setup lang="ts">
import { MinusStrokeIcon, PlusStrokeIcon } from "@liteds/icons-vue";
import { cn } from "@/lib/cn";
import type { FieldSize } from "../input-utils";

const { by, label, size, disabled } = defineProps<{ by: 1 | -1; label: string; size: FieldSize; disabled: boolean }>();
const emit = defineEmits<{ hold: [by: number]; step: [by: number] }>();

function onPointerdown(event: PointerEvent) {
  if (event.button === 0) emit("hold", by);
}

// A press without a pointer: screen readers and voice control.
function onClick(event: MouseEvent) {
  if (event.detail === 0) emit("step", by);
}
</script>

<template>
  <!-- The arrow keys do the same from the field, so the buttons stay out of the Tab order. -->
  <button
    type="button"
    :tabindex="-1"
    :aria-label="label"
    :disabled="disabled"
    @pointerdown="onPointerdown"
    @click="onClick"
    :class="
      cn(
        'flex h-full shrink-0 cursor-pointer touch-manipulation items-center justify-center text-fg-muted transition-colors select-none hover:bg-muted hover:text-fg active:bg-line disabled:pointer-events-none disabled:text-fg-subtle [&_svg]:size-4',
        size === 'sm' ? 'w-8' : size === 'md' ? 'w-9' : 'w-11',
        by < 0 ? 'rounded-l-md border-r border-line' : 'rounded-r-md border-l border-line',
      )
    "
  >
    <MinusStrokeIcon v-if="by < 0" aria-hidden="true" />
    <PlusStrokeIcon v-else aria-hidden="true" />
  </button>
</template>
