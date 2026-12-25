<script setup lang="ts">
import { DropdownMenuItem, type DropdownMenuItemProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { menuItem, menuItemDanger, menuItemDisabled } from "../overlay-styles";

interface Props extends /* @vue-ignore */ DropdownMenuItemProps {
  class?: HTMLAttributes["class"];
  tone?: "default" | "danger";
}
const { class: className, tone = "default" } = defineProps<Props>();
</script>

<template>
  <DropdownMenuItem data-slot="dropdown-menu-item" :class="cn(menuItem, menuItemDisabled, tone === 'danger' && menuItemDanger, className)">
    <slot />
  </DropdownMenuItem>
</template>
