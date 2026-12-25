<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <td data-slot="table-cell" :class="cn('h-12 px-4 align-middle whitespace-nowrap', className)">
    <slot />
  </td>
</template>
