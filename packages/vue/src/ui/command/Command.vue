<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { type CommandFilter, defaultFilter, provideCommand } from "./command";

/** Figma `Web / Command`: search field over grouped results (Results or Empty); filters as you type. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** Names the search field for screen readers. */
  label?: string;
  /** Decides which items fit what was typed. By default every word has to be in the item. */
  filter?: CommandFilter;
  /** Turn it off when the results are already filtered, on a server for example. */
  shouldFilter?: boolean;
}
const { class: className, label, filter = defaultFilter, shouldFilter = true } = defineProps<Props>();

const { inputId, onKeydown } = provideCommand({ filter: () => filter, shouldFilter: () => shouldFilter });
</script>

<template>
  <div
    data-slot="command"
    :class="cn('flex w-full flex-col overflow-hidden rounded-lg border border-line bg-bg text-fg shadow-md', className)"
    @keydown="onKeydown"
  >
    <label v-if="label" :for="inputId" class="sr-only">{{ label }}</label>
    <slot />
  </div>
</template>
