<script setup lang="ts">
import { ContextMenuContent, type ContextMenuContentProps, ContextMenuPortal } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { menuPanel } from "../overlay-styles";

/** Figma `Web / Context Menu`: the Dropdown Menu panel, opened with right-click or a long press. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ ContextMenuContentProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <ContextMenuPortal>
    <ContextMenuContent data-slot="context-menu-content" :class="cn(menuPanel, 'min-w-60', className)" v-bind="$attrs">
      <slot />
    </ContextMenuContent>
  </ContextMenuPortal>
</template>
