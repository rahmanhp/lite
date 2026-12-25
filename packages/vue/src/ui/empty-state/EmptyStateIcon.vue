<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <div
    data-slot="empty-state-icon"
    aria-hidden="true"
    :class="cn('flex size-12 items-center justify-center rounded-full bg-muted text-fg-muted [&_svg]:size-6', className)"
  >
    <slot />
  </div>
</template>
