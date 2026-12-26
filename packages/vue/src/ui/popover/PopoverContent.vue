<script setup lang="ts">
import { PopoverContent, type PopoverContentProps, PopoverPortal } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { openPanel } from "@/lib/focus";
import { floatingPanel } from "../overlay-styles";

/** Figma `Web / Popover`: a Material/Overlay panel 8px from its trigger, padding 16, gap 12. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ PopoverContentProps {
  class?: HTMLAttributes["class"];
  sideOffset?: number;
  align?: "center" | "end" | "start";
}
const { class: className, sideOffset = 8, align = "start" } = defineProps<Props>();
</script>

<template>
  <PopoverPortal>
    <PopoverContent
      data-slot="popover-content"
      :side-offset="sideOffset"
      :align="align"
      :class="cn(floatingPanel, 'flex w-65 flex-col gap-3 p-4', className)"
      v-bind="$attrs"
      @open-auto-focus="openPanel($event, $attrs)"
    >
      <slot />
    </PopoverContent>
  </PopoverPortal>
</template>
