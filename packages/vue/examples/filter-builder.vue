<script setup lang="ts">
import { shallowRef } from "vue";
import { FilterBuilder, type FilterGroup } from "@/components/ui/filter-builder";

const filters = shallowRef<FilterGroup>({ id: "root", match: "all", rules: [] });
</script>

<template>
  <FilterBuilder
    v-model="filters"
    :fields="[
      { id: 'name', label: 'Name', type: 'text' },
      { id: 'status', label: 'Status', type: 'select', options: [{ value: 'open', label: 'Open' }] },
    ]"
  />
</template>
