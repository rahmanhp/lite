<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { menuShortcut } from "../overlay-styles";

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <span aria-hidden="true" :class="cn(menuShortcut, className)">
    <slot />
  </span>
</template>
