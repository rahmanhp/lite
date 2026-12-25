<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** Figma `Web / Sidebar`: `surface` panel with a `line` right border, 240px (Expanded) or 64px (Collapsed). */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** Collapsed shows icons only (64px); labels stay for screen readers. */
  collapsed?: boolean;
}
const { class: className, collapsed = false } = defineProps<Props>();
</script>

<template>
  <nav
    data-slot="sidebar"
    :data-collapsed="collapsed || undefined"
    :class="
      cn(
        'group/sidebar flex h-full shrink-0 flex-col gap-0.5 border-r border-line bg-surface p-3 transition-[width]',
        collapsed ? 'w-16' : 'w-60',
        className,
      )
    "
  >
    <slot />
  </nav>
</template>
