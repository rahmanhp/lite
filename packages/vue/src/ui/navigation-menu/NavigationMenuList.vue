<script setup lang="ts">
import { NavigationMenuList, type NavigationMenuListProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ NavigationMenuListProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <NavigationMenuList data-slot="navigation-menu-list" :class="cn('flex items-center gap-1', className)">
    <slot />
  </NavigationMenuList>
</template>
