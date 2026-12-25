<script setup lang="ts">
import { NavigationMenuLink, type NavigationMenuLinkProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { itemClass } from "./navigation-menu";

/** A top-level link (set `active` for the current section) or, inside content, a card link. */

interface Props extends /* @vue-ignore */ NavigationMenuLinkProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <NavigationMenuLink data-slot="navigation-menu-link" :class="cn(itemClass, 'data-[active]:text-fg', className)">
    <slot />
  </NavigationMenuLink>
</template>
