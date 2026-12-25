<script setup lang="ts">
import { h } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";

/** Example content: replace it with your own. */
const content = {
  columns: { invoice: "Invoice", status: "Status", amount: "Amount" },
  statuses: { paid: "Paid", pending: "Pending", overdue: "Overdue" },
  filter: "Status",
  search: "Search invoices…",
  selectAll: "Select all rows",
  selectRow: (id: string) => `Select ${id}`,
  selected: (count: number, total: number) => `${count} of ${total} selected`,
  previous: "Previous",
  next: "Next",
  empty: "No invoices match your search.",
} as const;

type Invoice = { id: string; status: keyof typeof content.statuses; amount: number };

const INVOICES: Invoice[] = [
  { id: "INV-1024", status: "paid", amount: 250 },
  { id: "INV-1025", status: "pending", amount: 150 },
  { id: "INV-1026", status: "overdue", amount: 350 },
  { id: "INV-1027", status: "paid", amount: 450 },
  { id: "INV-1028", status: "pending", amount: 550 },
];

const BADGE = { paid: "success", pending: "secondary", overdue: "danger" } as const;

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const COLUMNS: DataTableColumn<Invoice>[] = [
  {
    key: "invoice",
    header: content.columns.invoice,
    cell: (row) => h("span", { class: "font-semibold" }, [row.id]),
    sortValue: (row) => row.id,
  },
  {
    key: "status",
    header: content.columns.status,
    cell: (row) => h(Badge, { variant: BADGE[row.status] }, () => [content.statuses[row.status]]),
    className: "w-30",
  },
  { key: "amount", header: content.columns.amount, cell: (row) => money.format(row.amount), sortValue: (row) => row.amount, align: "end" },
];

/** The latest records with search, status and paging. */
</script>

<template>
  <DataTable
    class="w-full"
    :columns="COLUMNS"
    :rows="INVOICES"
    :get-row-id="(row) => row.id"
    :search-text="(row) => `${row.id} ${content.statuses[row.status]}`"
    :page-size="3"
    :labels="{
      search: content.search,
      selectAll: content.selectAll,
      selectRow: content.selectRow,
      selected: content.selected,
      previous: content.previous,
      next: content.next,
      empty: content.empty,
    }"
  >
    <template #toolbar>
      <Button variant="secondary" size="sm">{{ content.filter }}</Button>
    </template>
  </DataTable>
</template>
