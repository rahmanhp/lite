<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { badgeVariants } from "./badge";

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  size?: "sm" | "md";
  variant?: "success" | "warning" | "danger" | "secondary" | "default" | "outline";
  /** A 6px dot in the text color before the label. */
  dot?: boolean;
}
const { class: className, size, variant, dot } = defineProps<Props>();
</script>

<template>
  <span data-slot="badge" :class="cn(badgeVariants({ variant, size }), className)">
    <span v-if="dot" aria-hidden="true" class="size-1.5 rounded-full bg-current"></span>
    <slot />
  </span>
</template>
