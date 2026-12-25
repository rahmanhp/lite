<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <caption data-slot="table-caption" :class="cn('caption-bottom py-3 text-caption text-fg-muted', className)">
    <slot />
  </caption>
</template>
