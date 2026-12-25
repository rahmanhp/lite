<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <ol data-slot="breadcrumb-list" :class="cn('flex flex-wrap items-center gap-1.5 text-small text-fg-muted', className)">
    <slot />
  </ol>
</template>
