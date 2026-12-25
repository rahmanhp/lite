<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** One fact in `meta`: an icon with a short text. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <span data-slot="page-header-meta" :class="cn('inline-flex items-center gap-1.5', className)">
    <slot />
  </span>
</template>
