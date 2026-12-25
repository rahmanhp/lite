<script setup lang="ts">
import { NavigationMenuRoot, type NavigationMenuRootProps, NavigationMenuViewport } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { floatingPanel } from "../overlay-styles";

/** Figma `Web / Navigation Menu`: 36px top-level items; menus open in a Material/Overlay panel below. */

interface Props extends /* @vue-ignore */ NavigationMenuRootProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <NavigationMenuRoot data-slot="navigation-menu" :class="cn('relative flex', className)">
    <slot />
    <div class="absolute top-full left-0 z-50 pt-2">
      <NavigationMenuViewport
        :class="
          cn(
            floatingPanel,
            'h-(--reka-navigation-menu-viewport-height) w-(--reka-navigation-menu-viewport-width) overflow-hidden transition-[width,height]',
          )
        "
      />
    </div>
  </NavigationMenuRoot>
</template>
