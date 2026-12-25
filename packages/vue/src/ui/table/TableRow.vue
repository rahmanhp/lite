<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <tr
    data-slot="table-row"
    :class="
      cn(
        'border-b border-line transition-colors last:border-b-0 data-[state=selected]:bg-muted [thead_&]:border-b [thead_&]:last:border-b',
        className,
      )
    "
  >
    <slot />
  </tr>
</template>
