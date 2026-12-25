<script setup lang="ts">
import { Primitive } from "reka-ui";
import type { ButtonHTMLAttributes, HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** A 32px page number; the current one gets a `line` border on `bg` and `aria-current="page"`. */

interface Props extends /* @vue-ignore */ ButtonHTMLAttributes {
  class?: HTMLAttributes["class"];
  isActive?: boolean;
  asChild?: boolean;
}
const { class: className, isActive, asChild = false } = defineProps<Props>();
</script>

<template>
  <Primitive
    as="a"
    :as-child="asChild"
    data-slot="pagination-link"
    :aria-current="isActive ? 'page' : undefined"
    :class="
      cn(
        'inline-flex size-8 items-center justify-center rounded-md border border-transparent text-small font-semibold text-fg-muted transition-colors hover:bg-muted hover:text-fg aria-[current=page]:border-line aria-[current=page]:bg-bg aria-[current=page]:text-fg',
        className,
      )
    "
  >
    <slot />
  </Primitive>
</template>
