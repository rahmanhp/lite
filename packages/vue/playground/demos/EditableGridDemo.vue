<script setup lang="ts">
import { EditableGrid } from "@/components/ui/editable-grid";
import { dataDemo as c } from "@/content/data-demo";
import { money } from "./work";

const h = c.grid.headers;

function onEditableGridAddRow() {
  return { id: crypto.randomUUID(), product: "", kind: "", stock: null, price: null, online: false };
}
</script>

<template>
  <EditableGrid
    :aria-label="c.grid.label"
    :default-rows="c.grid.rows"
    :columns="[
      { key: 'product', header: h.product, width: 180 },
      { key: 'kind', header: h.kind, type: 'select', options: [...c.grid.kinds], width: 130 },
      { key: 'stock', header: h.stock, type: 'number', width: 100, validate: (value) => (Number(value) < 0 ? c.grid.wrong : undefined) },
      { key: 'price', header: h.price, type: 'number', width: 110, format: money },
      { key: 'online', header: h.online, type: 'checkbox', width: 84 },
    ]"
    @add-row="onEditableGridAddRow"
  />
</template>
