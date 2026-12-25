<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { LABELS } from "./filter-chips";

/** A row of filters over a list. Each chip is on or off, or opens a menu with several values. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** Shows Clear all when set. Set it only while a filter is on. */
  onClear?: () => void;
  /** Keep the chips in one row that scrolls sideways, as on a phone. */
  scroll?: boolean;
  labels?: Partial<typeof LABELS>;
}
const { class: className, onClear, scroll = false, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
</script>

<template>
  <div
    role="group"
    data-slot="filter-chips"
    :class="
      cn(
        'flex w-full items-center gap-2',
        // Room for the focus ring, which a scrolling box would cut off.
        scroll ? '-m-1 overflow-x-auto p-1 [scrollbar-width:none]' : 'flex-wrap',
        className,
      )
    "
  >
    <slot />
    <button
      v-if="onClear"
      type="button"
      @click="onClear"
      class="h-8 shrink-0 animate-fade-in cursor-pointer rounded-full px-2 text-small font-medium text-link hover:underline"
    >
      {{ l.clear }}
    </button>
  </div>
</template>
