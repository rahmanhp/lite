<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** Text actions under the description (Body/Small Medium, 6px above). */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <div data-slot="alert-actions" :class="cn('flex gap-3 pt-1.5 text-small font-medium', className)">
    <slot />
  </div>
</template>
