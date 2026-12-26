<script setup lang="ts">
import { TabsList, type TabsListProps } from "reka-ui";
import { computed, type HTMLAttributes, provide } from "vue";
import { cn } from "@/lib/cn";
import { LIST, StyleContext, type TabsStyle } from "./tabs";

/**
 * Figma `Web / Tabs`: Line (2px `fg` underline on the selected tab) or Pill (selected tab on `bg` over `muted`).
 * Tabs draw no focus ring or tint: Reka UI focuses a tab on click too (so `:focus-visible` matches a mouse click), and
 * focus moves with the selection, so the selected tab's underline or pill already marks where the keyboard is.
 */

interface Props extends /* @vue-ignore */ TabsListProps {
  class?: HTMLAttributes["class"];
  variant?: TabsStyle;
}
const { class: className, variant = "line" } = defineProps<Props>();

provide(
  StyleContext,
  computed(() => variant),
);
</script>

<template>
  <TabsList data-slot="tabs-list" :class="cn(LIST[variant], className)">
    <slot />
  </TabsList>
</template>
