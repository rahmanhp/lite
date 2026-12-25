<script setup lang="ts">
import { SelectContent, type SelectContentProps, SelectPortal, SelectViewport } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { menuPanel } from "../overlay-styles";

/** The option list: a Material/Overlay menu as wide as the trigger, 4px below it. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ SelectContentProps {
  position?: "item-aligned" | "popper";
  class?: HTMLAttributes["class"];
  sideOffset?: number;
}
const { position = "popper", class: className, sideOffset = 4 } = defineProps<Props>();
</script>

<template>
  <SelectPortal>
    <SelectContent
      data-slot="select-content"
      :position="position"
      :side-offset="sideOffset"
      :class="
        cn(menuPanel, 'max-h-(--reka-select-content-available-height) min-w-(--reka-select-trigger-width) overflow-y-auto', className)
      "
      v-bind="$attrs"
    >
      <SelectViewport class="flex flex-col gap-0.5">
        <slot />
      </SelectViewport>
    </SelectContent>
  </SelectPortal>
</template>
