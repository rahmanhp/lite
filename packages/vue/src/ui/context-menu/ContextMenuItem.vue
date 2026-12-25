<script setup lang="ts">
import { ContextMenuItem, type ContextMenuItemProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { menuItem, menuItemDanger, menuItemDisabled } from "../overlay-styles";

interface Props extends /* @vue-ignore */ ContextMenuItemProps {
  class?: HTMLAttributes["class"];
  tone?: "default" | "danger";
}
const { class: className, tone = "default" } = defineProps<Props>();
</script>

<template>
  <ContextMenuItem data-slot="context-menu-item" :class="cn(menuItem, menuItemDisabled, tone === 'danger' && menuItemDanger, className)">
    <slot />
  </ContextMenuItem>
</template>
