<script setup lang="ts">
import { Primitive } from "reka-ui";
import type { ButtonHTMLAttributes, HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { linkVariants } from "./link";

interface Props extends /* @vue-ignore */ ButtonHTMLAttributes {
  class?: HTMLAttributes["class"];
  tone?: "muted" | "default";
  /** Render the child (for example `<RouterLink>` or `<NuxtLink>`) with the link styles. */
  asChild?: boolean;
}
const { class: className, tone, asChild = false } = defineProps<Props>();
</script>

<template>
  <Primitive as="a" :as-child="asChild" data-slot="link" :class="cn(linkVariants({ tone }), className)">
    <slot />
  </Primitive>
</template>
