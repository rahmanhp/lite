<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <tfoot data-slot="table-footer" :class="cn('border-t border-line bg-surface font-medium', className)">
    <slot />
  </tfoot>
</template>
