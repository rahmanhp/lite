<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { kbdVariants } from "./kbd";

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  size?: "sm" | "md";
}
const { class: className, size } = defineProps<Props>();
</script>

<template>
  <kbd data-slot="kbd" :class="cn(kbdVariants({ size }), className)">
    <slot />
  </kbd>
</template>
