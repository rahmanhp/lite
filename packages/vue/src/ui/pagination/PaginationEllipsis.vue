<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <span aria-hidden="true" :class="cn('inline-flex size-8 items-center justify-center text-small font-semibold text-fg-muted', className)">
    …
  </span>
</template>
