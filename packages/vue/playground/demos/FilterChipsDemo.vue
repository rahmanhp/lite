<script setup lang="ts">
import { computed, ref, shallowRef } from "vue";
import { FilterChip, FilterChipMenu, FilterChips } from "@/components/ui/filter-chips";
import { fill } from "@/components/ui/input-utils";
import { inputsDemo as c } from "@/content/inputs-demo";

const mine = ref(true);
const late = ref(false);
const status = shallowRef<string[]>([]);
const tasks = computed(() =>
  c.filters.tasks.filter(
    (task) => (!mine.value || task.mine) && (!late.value || task.late) && (status.value.length === 0 || status.value.includes(task.status)),
  ),
);
const clear = () => {
  mine.value = false;
  late.value = false;
  status.value = [];
};
</script>

<template>
  <div class="flex w-full max-w-120 flex-col gap-3 text-left">
    <FilterChips :aria-label="c.filters.label" :on-clear="mine || late || status.length > 0 ? clear : undefined">
      <FilterChip v-model="mine">{{ c.filters.mine }}</FilterChip>
      <FilterChip v-model="late" :count="c.filters.tasks.filter((task) => task.late).length">{{ c.filters.late }}</FilterChip>
      <FilterChipMenu v-model="status" :label="c.filters.status" :options="c.filters.statuses" />
    </FilterChips>
    <p role="status" class="text-caption text-fg-muted">{{ fill(c.filters.results, { count: tasks.length }) }}</p>
    <ul role="list" class="flex min-h-40 flex-col divide-y divide-line rounded-lg border border-line bg-bg px-3">
      <li v-for="task in tasks" :key="task.title" class="flex h-10 animate-fade-in items-center text-small text-fg">{{ task.title }}</li>
    </ul>
  </div>
</template>
