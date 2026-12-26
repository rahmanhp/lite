<script setup lang="ts">
import { FilterChip, FilterChipMenu, FilterChips } from "@/components/ui/filter-chips";
</script>

<template>
  <FilterChips aria-label="Filter tasks" @clear="clear">
    <FilterChip v-model="mine">My tasks</FilterChip>
    <FilterChipMenu v-model="status" label="Status" :options="statuses" />
  </FilterChips>
</template>
