<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** The current page: `fg`, semibold, `aria-current="page"`. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <span data-slot="breadcrumb-page" aria-current="page" :class="cn('font-semibold text-fg', className)">
    <slot />
  </span>
</template>
