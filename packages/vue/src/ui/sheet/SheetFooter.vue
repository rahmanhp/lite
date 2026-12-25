<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** Actions pinned to the bottom of the sheet. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <div data-slot="sheet-footer" :class="cn('mt-auto flex justify-end gap-2', className)">
    <slot />
  </div>
</template>
