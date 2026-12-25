<script setup lang="ts">
import { HoverCardContent, type HoverCardContentProps, HoverCardPortal } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** Figma `Web / Hover Card`: a 300px `bg` card with `line` border and Elevation/md; extra detail, never essential. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ HoverCardContentProps {
  class?: HTMLAttributes["class"];
  sideOffset?: number;
}
const { class: className, sideOffset = 8 } = defineProps<Props>();
</script>

<template>
  <HoverCardPortal>
    <HoverCardContent
      data-slot="hover-card-content"
      :side-offset="sideOffset"
      :class="
        cn(
          'z-50 flex w-75 flex-col gap-3 rounded-lg border border-line bg-bg p-4 text-fg shadow-md outline-none data-[state=open]:animate-pop-in data-[state=closed]:animate-pop-out',
          className,
        )
      "
      v-bind="$attrs"
    >
      <slot />
    </HoverCardContent>
  </HoverCardPortal>
</template>
