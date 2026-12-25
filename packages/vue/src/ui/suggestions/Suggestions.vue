<script setup lang="ts">
import { computed, type HTMLAttributes, provide } from "vue";
import { cn } from "@/lib/cn";
import { type Layout, LayoutContext } from "./suggestions";

/** Figma `Web / Suggestions`: prompts to start with or to go on with. They arrive one by one. */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "layout"> {
  class?: HTMLAttributes["class"];
  /** Pills that wrap, or rows with a line between them. */
  layout?: Layout;
}
const { class: className, layout = "row" } = defineProps<Props>();

provide(
  LayoutContext,
  computed(() => layout),
);
</script>

<template>
  <ul
    data-slot="suggestions"
    role="list"
    :class="
      cn(
        'w-full *:animate-suggestion-in *:nth-2:[animation-delay:60ms] *:nth-3:[animation-delay:120ms] *:nth-4:[animation-delay:180ms] motion-reduce:*:animate-none',
        layout === 'row' ? 'flex flex-wrap gap-2' : 'flex flex-col divide-y divide-line',
        className,
      )
    "
  >
    <slot />
  </ul>
</template>
