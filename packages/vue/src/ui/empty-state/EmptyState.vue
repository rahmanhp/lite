<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** Figma `Web / Empty State`: First use or No results; icon, title, description and one action, centered. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <div
    data-slot="empty-state"
    :class="
      cn('flex flex-col items-center gap-3 rounded-lg border border-line px-6 py-10 text-center [&>[data-slot=button]]:mt-1', className)
    "
  >
    <slot />
  </div>
</template>
