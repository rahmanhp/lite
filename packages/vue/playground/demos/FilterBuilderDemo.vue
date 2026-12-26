<script setup lang="ts">
import { computed, shallowRef } from "vue";
import { FilterBuilder, type FilterGroup } from "@/components/ui/filter-builder";
import { navigationDemo as c } from "@/content/navigation-demo";

const { simple = false } = defineProps<{
  simple?: boolean;
}>();

const start = computed<FilterGroup>(() => (simple ? { id: "root", match: "all", rules: [] } : c.filters.value));
const value = shallowRef(start.value);
</script>

<template>
  <FilterBuilder v-model="value" class="max-w-170" :fields="c.filters.fields" :max-depth="simple ? 1 : 2" />
</template>
