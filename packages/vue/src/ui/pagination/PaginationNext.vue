<script setup lang="ts">
import { ChevronRightStrokeIcon } from "@liteds/icons-vue";
import type { AnchorHTMLAttributes, HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { buttonVariants } from "../button";

interface Props extends /* @vue-ignore */ AnchorHTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <a :class="cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'gap-1 px-2.5', className)">
    <slot />
    <ChevronRightStrokeIcon aria-hidden="true" />
  </a>
</template>
