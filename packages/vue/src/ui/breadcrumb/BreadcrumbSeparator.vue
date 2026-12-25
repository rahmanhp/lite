<script setup lang="ts">
import { ChevronRightStrokeIcon } from "@liteds/icons-vue";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <li role="presentation" aria-hidden="true" :class="cn('text-fg-subtle [&_svg]:size-3.5', className)">
    <slot><ChevronRightStrokeIcon /></slot>
  </li>
</template>
