<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** Title row; leaves room for the close button. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <div data-slot="dialog-header" :class="cn('flex min-h-8 flex-col gap-2 pr-10', className)">
    <slot />
  </div>
</template>
