<script setup lang="ts">
import { NavigationMenuContent, type NavigationMenuContentProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ NavigationMenuContentProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <NavigationMenuContent data-slot="navigation-menu-content" :class="cn('w-max p-2', className)">
    <slot />
  </NavigationMenuContent>
</template>
