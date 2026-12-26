<script setup lang="ts">
import { SortableList } from "@/components/ui/sortable-list";
</script>

<template>
  <SortableList v-model:items="tasks" aria-label="Tasks" />
</template>
