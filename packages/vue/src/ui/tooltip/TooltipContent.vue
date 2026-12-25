<script setup lang="ts">
import { TooltipArrow, TooltipContent, type TooltipContentProps, TooltipPortal } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** Figma `Web / Tooltip`: inverted (`fg` background, `bg` text), Caption Medium, radius md, with an arrow. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ TooltipContentProps {
  class?: HTMLAttributes["class"];
  sideOffset?: number;
}
const { class: className, sideOffset = 4 } = defineProps<Props>();
</script>

<template>
  <TooltipPortal>
    <TooltipContent
      data-slot="tooltip-content"
      :side-offset="sideOffset"
      :class="
        cn(
          'z-50 rounded-md bg-fg px-2 py-1 text-caption font-medium text-bg data-[state=closed]:animate-fade-out data-[state=delayed-open]:animate-fade-in data-[state=instant-open]:animate-fade-in',
          className,
        )
      "
      v-bind="$attrs"
    >
      <slot />
      <TooltipArrow :width="10" :height="6" class="fill-fg" />
    </TooltipContent>
  </TooltipPortal>
</template>
