<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** Figma `Web / Skeleton`: `muted` blocks (text lines r4, avatars round, media r12) that pulse while loading. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <div data-slot="skeleton" aria-hidden="true" :class="cn('animate-pulse rounded-sm bg-muted', className)">
    <slot />
  </div>
</template>
