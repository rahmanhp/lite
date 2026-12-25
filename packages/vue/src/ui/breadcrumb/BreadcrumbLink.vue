<script setup lang="ts">
import { Primitive } from "reka-ui";
import type { ButtonHTMLAttributes, HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ ButtonHTMLAttributes {
  class?: HTMLAttributes["class"];
  asChild?: boolean;
}
const { class: className, asChild = false } = defineProps<Props>();
</script>

<template>
  <Primitive as="a" :as-child="asChild" data-slot="breadcrumb-link" :class="cn('rounded-sm transition-colors hover:text-fg', className)">
    <slot />
  </Primitive>
</template>
