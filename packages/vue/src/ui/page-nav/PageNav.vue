<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { type PageNavItem, useActiveSection } from "./page-nav";
import PageNavBar from "./PageNavBar.vue";

/**
 * Figma `Site / Page Nav`. "On this page" with the current section marked (scroll-spy). Wider than 1024px: an inline
 * list with a left rule. Up to 1024px: a card floating at the bottom of the viewport that shows the current section
 * and opens its list upward.
 */

const {
  items,
  label,
  class: className,
  barClassName,
} = defineProps<{
  items: PageNavItem[];
  /** Visible title and accessible name, e.g. "On this page". */
  label: string;
  class?: HTMLAttributes["class"];
  /** Classes for the floating card (up to 1024px), e.g. to place it somewhere other than the bottom of the viewport. */
  barClassName?: string;
}>();

const active = useActiveSection(() => items.map((item) => item.id));
</script>

<template>
  <nav data-slot="page-nav" :aria-label="label" :class="cn('hidden w-50 flex-col gap-3 wide:flex', className)">
    <p class="text-caption font-semibold text-fg">{{ label }}</p>
    <ul class="border-l border-line">
      <li v-for="item in items" :key="item.id">
        <a
          :href="`#${item.id}`"
          :aria-current="item.id === active ? 'location' : undefined"
          class="-ml-px block rounded-r-sm border-l border-transparent py-1 pl-3 text-small text-fg-muted transition-colors hover:text-fg aria-[current=location]:border-fg aria-[current=location]:font-medium aria-[current=location]:text-fg"
        >
          {{ item.label }}
        </a>
      </li>
    </ul>
  </nav>
  <PageNavBar :items="items" :label="label" :active="active" :class="barClassName" />
</template>
