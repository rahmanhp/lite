<script setup lang="ts">
import { NavigationMenuLink, type NavigationMenuLinkProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** A link inside an open menu: title and a muted description. */

interface Props extends /* @vue-ignore */ NavigationMenuLinkProps {
  class?: HTMLAttributes["class"];
  title: string;
  description?: string;
}
const { class: className, title, description } = defineProps<Props>();
</script>

<template>
  <NavigationMenuLink :class="cn('flex w-56 flex-col gap-0.5 rounded-sm p-3 transition-colors hover:bg-muted', className)">
    <span class="text-small font-semibold text-fg">{{ title }}</span>
    <span v-if="description" class="text-caption text-fg-muted">{{ description }}</span>
  </NavigationMenuLink>
</template>
