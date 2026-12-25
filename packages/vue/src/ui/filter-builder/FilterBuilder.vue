<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { type FilterField, type FilterGroup, LABELS } from "./filter-builder";
import Group from "./Group.vue";

/**
 * Conditions that people put together themselves: a field, a rule and a value, joined by "all" or "any". A group holds
 * conditions of its own, for questions such as "open, and from Ayu or Budi".
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** What people can filter by. */
  fields: readonly FilterField[];
  modelValue: FilterGroup;
  /** How many groups fit in each other: 1 allows no groups in the list. */
  maxDepth?: number;
  labels?: Partial<Omit<typeof LABELS, "operators">> & { operators?: Partial<(typeof LABELS)["operators"]> };
}
const { class: className, fields, modelValue, maxDepth = 2, labels } = defineProps<Props>();
const emit = defineEmits<{ "update:modelValue": [value: FilterGroup] }>();

const l = computed(() => ({ ...LABELS, ...labels, operators: { ...LABELS.operators, ...labels?.operators } }));
</script>

<template>
  <div data-slot="filter-builder" :class="cn('@container w-full text-left', className)">
    <Group
      :group="modelValue"
      :root="modelValue"
      :depth="1"
      :fields="fields"
      :max-depth="maxDepth"
      :l="l"
      @change="emit('update:modelValue', $event)"
    />
  </div>
</template>
