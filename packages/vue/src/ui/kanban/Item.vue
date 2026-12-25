<script setup lang="ts">
import { useSortable } from "@dnd-kit/vue/sortable";
import { useTemplateRef } from "vue";
import { cn } from "@/lib/cn";
import { CARD } from "./kanban";

const { id, index, column, onSelect } = defineProps<{
  id: string;
  index: number;
  column: string;
  onSelect?: () => void;
}>();

const element = useTemplateRef<HTMLLIElement>("element");
const handle = useTemplateRef<HTMLDivElement>("handle");
const { isDragSource } = useSortable({ id: () => id, index: () => index, group: () => column, element, handle });
</script>

<template>
  <li ref="element" :class="cn('relative', isDragSource && 'opacity-40')">
    <div
      ref="handle"
      role="button"
      tabindex="0"
      :class="cn(CARD, 'cursor-grab transition-colors select-none hover:border-line-strong')"
      @click="onSelect?.()"
      @keydown.enter="!isDragSource && onSelect?.()"
    >
      <slot />
    </div>
    <slot name="menu" />
  </li>
</template>
