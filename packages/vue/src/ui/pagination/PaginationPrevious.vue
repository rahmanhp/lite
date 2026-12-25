<script setup lang="ts">
import { ChevronLeftStrokeIcon } from "@liteds/icons-vue";
import type { AnchorHTMLAttributes, HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { buttonVariants } from "../button";

/** Previous / Next as small Ghost buttons with a chevron; pass the visible label as children. */

interface Props extends /* @vue-ignore */ AnchorHTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <a :class="cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'gap-1 px-2.5', className)">
    <ChevronLeftStrokeIcon aria-hidden="true" />
    <slot />
  </a>
</template>
