<script setup lang="ts">
import { ScrollAreaScrollbar, type ScrollAreaScrollbarProps, ScrollAreaThumb } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ ScrollAreaScrollbarProps {
  orientation?: "horizontal" | "vertical";
  class?: HTMLAttributes["class"];
}
const { orientation = "vertical", class: className } = defineProps<Props>();
</script>

<template>
  <ScrollAreaScrollbar
    data-slot="scroll-area-scrollbar"
    :orientation="orientation"
    :class="
      cn(
        'flex touch-none p-px transition-colors select-none data-[orientation=horizontal]:h-2.5 data-[orientation=horizontal]:flex-col data-[orientation=vertical]:h-full data-[orientation=vertical]:w-2.5',
        className,
      )
    "
  >
    <ScrollAreaThumb class="relative flex-1 rounded-full bg-line-strong" />
  </ScrollAreaScrollbar>
</template>
