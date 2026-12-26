<script setup lang="ts">
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";

const columns: DataTableColumn<Invoice>[] = [
  { key: "id", header: "Invoice", cell: (row) => row.id, sortValue: (row) => row.id },
  { key: "amount", header: "Amount", cell: (row) => money.format(row.amount), align: "end" },
];
</script>

<template>
  <DataTable :columns="columns" :rows="invoices" :get-row-id="(row) => row.id" :page-size="10" :labels="labels" />
</template>
