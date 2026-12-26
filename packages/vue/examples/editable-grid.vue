<script setup lang="ts">
import { EditableGrid } from "@/components/ui/editable-grid";
</script>

<template>
  <EditableGrid
    v-model:rows="rows"
    aria-label="Products"
    :columns="[
      { key: 'product', header: 'Product' },
      { key: 'stock', header: 'In stock', type: 'number' },
    ]"
  />
</template>
