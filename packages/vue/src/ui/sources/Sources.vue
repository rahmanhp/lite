<script setup lang="ts">
import { type ButtonHTMLAttributes, computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { Popover, PopoverContent, PopoverTrigger } from "../popover";
import SourceIcon from "./SourceIcon.vue";
import SourceList from "./SourceList.vue";
import { LABELS, type Source } from "./sources";

/** Figma `Web / Sources` Type=Summary: up to three site icons and the count, opening the list in a popover. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ ButtonHTMLAttributes {
  class?: HTMLAttributes["class"];
  items: Source[];
  /** Opens the list from outside. */
  open?: boolean;
  "onUpdate:open"?: (open: boolean) => void;
  labels?: Partial<typeof LABELS>;
}
const { class: className, items, open = undefined, "onUpdate:open": onOpenChange, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
</script>

<template>
  <Popover v-if="!(items.length === 0)" :open="open" @update:open="onOpenChange">
    <PopoverTrigger as-child>
      <button
        type="button"
        data-slot="sources"
        :class="
          cn(
            'inline-flex h-8 w-fit cursor-pointer items-center gap-2 rounded-full border border-line px-2.5 text-caption text-fg transition-colors hover:bg-muted data-[state=open]:bg-muted',
            className,
          )
        "
        v-bind="$attrs"
      >
        <span aria-hidden="true" class="flex -space-x-1.5">
          <SourceIcon
            v-for="(source, i) in items.slice(0, 3)"
            :key="`${i}-${source.title}`"
            :source="source"
            :index="i"
            class="size-5 border border-bg"
          />
        </span>
        {{ l.count(items.length) }}
      </button>
    </PopoverTrigger>
    <PopoverContent :aria-label="l.list" class="w-80 max-w-[calc(100vw-2rem)] p-0">
      <SourceList :items="items" :labels="labels" class="border-0 bg-transparent" />
    </PopoverContent>
  </Popover>
</template>
