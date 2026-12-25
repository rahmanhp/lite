<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <div :class="cn('flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end', className)">
    <slot />
  </div>
</template>
