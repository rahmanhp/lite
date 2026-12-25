<script setup lang="ts">
import type { HTMLAttributes, SVGAttributes } from "vue";
import { cn } from "@/lib/cn";
import { SIZES } from "./spinner";

/** Figma `Web / Spinner`: a `muted` ring with a `primary` arc; 16, 20, 24, 32. */

interface Props extends /* @vue-ignore */ SVGAttributes {
  class?: HTMLAttributes["class"];
  size?: keyof typeof SIZES;
  /** What is loading, for screen readers (role="status"). Omit only when nearby text already says it. */
  label?: string;
}
const { class: className, size = 20, label } = defineProps<Props>();
</script>

<template>
  <svg
    data-slot="spinner"
    viewBox="0 0 24 24"
    fill="none"
    :role="label ? 'status' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : true"
    :class="cn('shrink-0 animate-spin', SIZES[size], className)"
  >
    <circle cx="12" cy="12" r="10" stroke-width="3" class="stroke-muted"></circle>
    <path d="M12 2a10 10 0 0 1 10 10" stroke-width="3" stroke-linecap="round" class="stroke-primary"></path>
  </svg>
</template>
