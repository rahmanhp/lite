<script setup lang="ts">
import type { ButtonHTMLAttributes, HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** Six dots: hold it to move the row or the card. */

interface Props extends /* @vue-ignore */ ButtonHTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <button
    type="button"
    :class="
      cn(
        'inline-flex h-8 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-sm text-fg-muted transition-colors hover:bg-muted hover:text-fg active:cursor-grabbing',
        className,
      )
    "
  >
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" class="size-4">
      <template v-for="y in [3.5, 8, 12.5]" :key="y">
        <circle v-for="x in [5.5, 10.5]" :key="x" :cx="x" :cy="y" r="1.25"></circle>
      </template>
    </svg>
  </button>
</template>
