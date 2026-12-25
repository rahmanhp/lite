<script setup lang="ts">
import { computed, onMounted, useTemplateRef } from "vue";
import { cn } from "@/lib/cn";
import type { GridColumn } from "./editable-grid";

/** The field on top of the cell while it is edited. */

const { column, value } = defineProps<{
  column: GridColumn;
  value: string;
}>();
const emit = defineEmits<{
  change: [value: string];
  /** Without a value: what was typed. */
  commit: [value?: string];
}>();

const field = useTemplateRef<HTMLElement>("field");
onMounted(() => field.value?.focus());
const shared = computed(() => ({
  "aria-label": column.header,
  value,
  onBlur: () => emit("commit"),
  class: cn(
    "absolute inset-0 size-full bg-bg px-3 text-small text-fg shadow-[inset_0_0_0_2px_var(--color-link)] outline-none",
    column.type === "number" && "text-right",
  ),
}));
</script>

<template>
  <select v-if="column.type === 'select'" ref="field" v-bind="shared" @change="emit('commit', ($event.target as HTMLSelectElement).value)">
    <option v-if="!column.options?.includes(value)" :value="value">{{ value }}</option>
    <option v-for="option in column.options" :key="option" :value="option">{{ option }}</option>
  </select>
  <input
    v-else
    ref="field"
    v-bind="shared"
    type="text"
    :inputmode="column.type === 'number' ? 'decimal' : undefined"
    @input="emit('change', ($event.target as HTMLInputElement).value)"
  />
</template>
