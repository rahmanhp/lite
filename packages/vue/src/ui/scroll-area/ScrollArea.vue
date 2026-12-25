<script setup lang="ts">
import { ScrollAreaCorner, ScrollAreaRoot, type ScrollAreaRootProps, ScrollAreaViewport } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import ScrollBar from "./ScrollBar.vue";

/**
 * Figma `Web / Scroll Area`: content that scrolls inside a fixed box, with a thin `line-strong` thumb. The viewport
 * takes keyboard focus so it can be scrolled without a mouse; name it with `aria-label` when it holds a list.
 */

interface Props extends /* @vue-ignore */ ScrollAreaRootProps {
  class?: HTMLAttributes["class"];
  ariaLabel?: string;
}
const { class: className, ariaLabel } = defineProps<Props>();
</script>

<template>
  <ScrollAreaRoot data-slot="scroll-area" :class="cn('relative overflow-hidden', className)">
    <ScrollAreaViewport
      :tabindex="0"
      :role="ariaLabel ? 'region' : undefined"
      :aria-label="ariaLabel"
      class="size-full rounded-[inherit] focus-visible:-outline-offset-2"
    >
      <slot />
    </ScrollAreaViewport>
    <ScrollBar />
    <ScrollBar orientation="horizontal" />
    <ScrollAreaCorner />
  </ScrollAreaRoot>
</template>
