<script setup lang="ts">
import { Gantt } from "@/components/ui/gantt";
import { dataDemo as c } from "@/content/data-demo";

const { readonly: readOnly = false } = defineProps<{
  readonly?: boolean;
}>();
</script>

<template>
  <Gantt
    :default-tasks="c.gantt.tasks.map((task) => ({ ...task, after: 'after' in task ? [...task.after] : undefined }))"
    :today="c.gantt.today"
    :read-only="readOnly"
    :default-zoom="readOnly ? 'month' : 'week'"
  />
</template>
