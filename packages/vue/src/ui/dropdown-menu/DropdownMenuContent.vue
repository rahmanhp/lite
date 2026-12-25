<script setup lang="ts">
import { DropdownMenuContent, type DropdownMenuContentProps, DropdownMenuPortal } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { menuPanel } from "../overlay-styles";

/** Figma `Web / Dropdown Menu`: Material/Overlay panel of `Web / Menu Item` rows. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ DropdownMenuContentProps {
  class?: HTMLAttributes["class"];
  sideOffset?: number;
  align?: "center" | "end" | "start";
}
const { class: className, sideOffset = 4, align = "start" } = defineProps<Props>();
</script>

<template>
  <DropdownMenuPortal>
    <DropdownMenuContent
      data-slot="dropdown-menu-content"
      :side-offset="sideOffset"
      :align="align"
      :class="cn(menuPanel, className)"
      v-bind="$attrs"
    >
      <slot />
    </DropdownMenuContent>
  </DropdownMenuPortal>
</template>
