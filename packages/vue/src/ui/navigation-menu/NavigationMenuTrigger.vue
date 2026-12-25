<script setup lang="ts">
import { ChevronDownStrokeIcon } from "@liteds/icons-vue";
import { NavigationMenuTrigger, type NavigationMenuTriggerProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { itemClass } from "./navigation-menu";

interface Props extends /* @vue-ignore */ NavigationMenuTriggerProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <NavigationMenuTrigger data-slot="navigation-menu-trigger" :class="cn(itemClass, 'group', className)">
    <slot />
    <ChevronDownStrokeIcon aria-hidden="true" class="size-3.5 transition-transform group-data-[state=open]:rotate-180" />
  </NavigationMenuTrigger>
</template>
