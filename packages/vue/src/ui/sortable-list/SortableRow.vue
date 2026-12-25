<script setup lang="ts">
import { useSortable } from "@dnd-kit/vue/sortable";
import { useTemplateRef } from "vue";
import { cn } from "@/lib/cn";
import { DragHandle } from "../data-utils";
import type { SortableItem } from "./sortable-list";

const { item, index, name } = defineProps<{
  item: SortableItem;
  index: number;
  name: string;
}>();

const element = useTemplateRef<HTMLLIElement>("element");
const handle = useTemplateRef<InstanceType<typeof DragHandle>>("handle");
const { isDragSource } = useSortable({
  id: () => item.id,
  index: () => index,
  disabled: () => Boolean(item.disabled),
  element,
  handle,
});
</script>

<template>
  <li
    ref="element"
    :class="
      cn(
        'flex min-h-12 items-center gap-2 rounded-md border border-line bg-bg py-1.5 pr-1.5 pl-2',
        isDragSource && 'relative z-10 border-line-strong shadow-lg',
        item.disabled && 'bg-surface',
      )
    "
  >
    <DragHandle
      ref="handle"
      :aria-label="name"
      :aria-disabled="item.disabled || undefined"
      :class="cn(item.disabled && 'pointer-events-none opacity-50')"
    />
    <slot />
  </li>
</template>
