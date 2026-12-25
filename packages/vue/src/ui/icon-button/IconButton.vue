<script setup lang="ts">
import { Primitive } from "reka-ui";
import type { ButtonHTMLAttributes, HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { iconButtonVariants } from "./icon-button";

/** Passed on as they are. */
interface Inherited {
  /** Required: an icon-only button needs a name for screen readers (also used as its tooltip text). */
  "aria-label": string;
}
interface Props extends /* @vue-ignore */ Omit<ButtonHTMLAttributes, "type" | "aria-label">, /* @vue-ignore */ Inherited {
  class?: HTMLAttributes["class"];
  type?: "button" | "submit" | "reset";
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "secondary" | "ghost";
  asChild?: boolean;
}
const { class: className, type, size, variant, asChild = false } = defineProps<Props>();
</script>

<template>
  <Primitive
    as="button"
    :as-child="asChild"
    data-slot="icon-button"
    :type="asChild ? type : (type ?? 'button')"
    :class="cn(iconButtonVariants({ variant, size }), className)"
  >
    <slot />
  </Primitive>
</template>
