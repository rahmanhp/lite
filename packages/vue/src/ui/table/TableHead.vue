<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <th
    data-slot="table-head"
    :class="cn('h-10 px-4 text-left align-middle text-caption font-medium whitespace-nowrap text-fg-muted', className)"
  >
    <slot />
  </th>
</template>
