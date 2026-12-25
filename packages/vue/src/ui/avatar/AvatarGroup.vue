<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** Figma `Web / Avatar Group`: overlapping by 8px, each with a 2px `bg` ring. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <div data-slot="avatar-group" :class="cn('flex -space-x-2 [&>*]:ring-2 [&>*]:ring-bg', className)">
    <slot />
  </div>
</template>
