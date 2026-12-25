<script setup lang="ts">
import { Primitive } from "reka-ui";
import type { ButtonHTMLAttributes, HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { buttonVariants } from "./button";

interface Props extends /* @vue-ignore */ Omit<ButtonHTMLAttributes, "type"> {
  type?: "button" | "submit" | "reset";
  class?: HTMLAttributes["class"];
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "danger" | "secondary" | "ghost";
  /** Render the child element (a link, for example) with the button's styles instead of a `<button>`. */
  asChild?: boolean;
}
const { type, class: className, size, variant, asChild = false } = defineProps<Props>();
</script>

<template>
  <Primitive
    as="button"
    :as-child="asChild"
    data-slot="button"
    :type="asChild ? type : (type ?? 'button')"
    :class="cn(buttonVariants({ variant, size }), className)"
  >
    <slot />
  </Primitive>
</template>
