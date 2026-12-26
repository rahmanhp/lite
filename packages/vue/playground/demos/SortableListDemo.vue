<script setup lang="ts">
import { SortableList } from "@/components/ui/sortable-list";
import { dataDemo as c } from "@/content/data-demo";

const { plain = false } = defineProps<{
  plain?: boolean;
}>();
</script>

<template>
  <SortableList
    v-if="plain"
    :aria-label="c.sortable.plainLabel"
    :default-items="[...c.sortable.plain]"
    :move-buttons="false"
    class="max-w-80"
  />
  <SortableList v-else :aria-label="c.sortable.label" :default-items="[...c.sortable.items]" class="max-w-104" />
</template>
