<script setup lang="ts">
import { type ButtonHTMLAttributes, computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { Popover, PopoverContent, PopoverTrigger } from "../popover";
import SourceRow from "./SourceRow.vue";
import { LABELS, type Source } from "./sources";

/** Figma `Web / Sources` Type=Inline: a 20px number after the sentence it supports; it opens that one source. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ ButtonHTMLAttributes {
  class?: HTMLAttributes["class"];
  source: Source;
  /** The place of the source in the list, from 1. */
  number?: number;
  labels?: Partial<typeof LABELS>;
}
const { class: className, source, number = 1, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
</script>

<template>
  <Popover>
    <PopoverTrigger as-child>
      <button
        type="button"
        data-slot="source-mark"
        :aria-label="l.mark(number, source.title)"
        :class="
          cn(
            'relative inline-flex size-5 cursor-pointer items-center justify-center rounded-sm bg-muted align-middle text-caption font-medium text-fg-muted tabular-nums transition-colors before:absolute before:-inset-0.5 hover:text-fg data-[state=open]:text-fg',
            className,
          )
        "
        v-bind="$attrs"
      >
        {{ number }}
      </button>
    </PopoverTrigger>
    <PopoverContent :aria-label="l.mark(number, source.title)" class="w-70 p-2">
      <SourceRow :source="source" :index="number - 1" :new-tab="l.newTab" :show-index="false" />
    </PopoverContent>
  </Popover>
</template>
