<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { COLUMNS, ROWS } from "./bento-grid";

/** One card: a picture or a small demo as its children, with the title and a line of text under it. */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "title"> {
  class?: HTMLAttributes["class"];
  title?: string;
  description?: string;
  icon?: string;
  /** How many columns and rows the card takes, when there is space for them. */
  columns?: 1 | 2 | 3;
  rows?: 1 | 2;
  /** Makes the whole card a link. */
  href?: string;
}
const { class: className, title, description, icon, columns = 1, rows = 1, href } = defineProps<Props>();
</script>

<template>
  <article
    data-slot="bento-card"
    :class="
      cn(
        'group/bento relative flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-bg text-left text-fg transition-shadow',
        href && 'has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring hover:shadow-md',
        COLUMNS[columns],
        ROWS[rows],
        className,
      )
    "
  >
    <div v-if="$slots.default" class="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
      <slot />
    </div>
    <div :class="cn('flex flex-col gap-1 p-5', $slots.default ? '' : 'mt-auto')">
      <span v-if="icon || $slots.icon" class="mb-2 text-link [&_svg]:size-6">
        <slot name="icon">{{ icon }}</slot>
      </span>
      <h3 class="text-h6">
        <a v-if="href" :href="href" class="outline-none after:absolute after:inset-0">
          <slot name="title">{{ title }}</slot>
        </a>
        <slot v-else name="title">{{ title }}</slot>
      </h3>
      <p v-if="description || $slots.description" class="text-small text-fg-muted">
        <slot name="description">{{ description }}</slot>
      </p>
    </div>
  </article>
</template>
