<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { cardVariants } from "./card";

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  variant?: "outlined" | "elevated";
}
const { class: className, variant } = defineProps<Props>();
</script>

<template>
  <div data-slot="card" :class="cn(cardVariants({ variant }), className)">
    <slot />
  </div>
</template>
