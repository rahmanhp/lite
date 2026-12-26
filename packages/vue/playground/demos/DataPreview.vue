<script setup lang="ts">
import { h } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Chart } from "@/components/ui/chart";
import { CodeBlock } from "@/components/ui/code-block";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { preview as copy } from "@/content/preview";
import PreviewRow from "./PreviewRow.vue";
import PreviewSection from "./PreviewSection.vue";

const s = copy.sections;

type Invoice = { id: string; status: keyof typeof s.table.statuses; amount: number };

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
    header: s.table.columns.invoice,
    cell: (row) => h("span", { class: "font-semibold" }, [row.id]),
    sortValue: (row) => row.id,
  },
  {
    key: "status",
    header: s.table.columns.status,
    cell: (row) => h(Badge, { variant: BADGE[row.status] }, () => [s.table.statuses[row.status]]),
    className: "w-30",
  },
  {
    key: "amount",
    header: s.table.columns.amount,
    cell: (row) => money.format(row.amount),
    sortValue: (row) => row.amount,
    align: "end",
  },
];

const VISITORS = [42, 58, 51, 74, 66, 88];

/** Wave 5 (C9 Data): Table, Data Table, Code Block, Chart. */
</script>

<template>
  <PreviewSection id="table" :title="s.table.title">
    <Table container-class-name="max-w-140">
      <TableCaption>{{ s.table.caption }}</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>{{ s.table.columns.invoice }}</TableHead>
          <TableHead class="w-30">{{ s.table.columns.status }}</TableHead>
          <TableHead class="text-right">{{ s.table.columns.amount }}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="row in INVOICES.slice(0, 3)" :key="row.id">
          <TableCell class="font-semibold">{{ row.id }}</TableCell>
          <TableCell>
            <Badge :variant="BADGE[row.status]">{{ s.table.statuses[row.status] }}</Badge>
          </TableCell>
          <TableCell class="text-right">{{ money.format(row.amount) }}</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </PreviewSection>
  <PreviewSection id="data-table" :title="s.dataTable.title">
    <DataTable
      class="max-w-150"
      :columns="COLUMNS"
      :rows="INVOICES"
      :get-row-id="(row) => row.id"
      :search-text="(row) => `${row.id} ${s.table.statuses[row.status]}`"
      :page-size="3"
      :labels="{
        search: s.dataTable.search,
        selectAll: s.dataTable.selectAll,
        selectRow: (id) => `${s.dataTable.selectRow} ${id}`,
        selected: (count, total) => `${count} ${s.dataTable.selected} ${total} ${s.dataTable.selectedSuffix}`,
        previous: s.dataTable.previous,
        next: s.dataTable.next,
        empty: s.dataTable.empty,
      }"
    >
      <template #toolbar>
        <Button variant="secondary" size="sm">{{ s.dataTable.filter }}</Button>
      </template>
    </DataTable>
  </PreviewSection>
  <PreviewSection id="code-block" :title="s.codeBlock.title">
    <PreviewRow :label="s.codeBlock.types.header">
      <CodeBlock
        class="w-120 max-w-full"
        :title="s.codeBlock.file"
        :code="s.codeBlock.code"
        :copy-label="s.codeBlock.copy"
        :copied-label="s.codeBlock.copied"
      />
    </PreviewRow>
    <PreviewRow :label="s.codeBlock.types.plain">
      <CodeBlock class="w-120 max-w-full" :code="s.codeBlock.code" :copy-label="s.codeBlock.copy" :copied-label="s.codeBlock.copied" />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="chart" :title="s.chart.title">
    <div class="grid gap-6 md:grid-cols-2">
      <Chart
        v-for="type in ['bar', 'line'] as const"
        :key="type"
        :type="type"
        :title="s.chart.visitors"
        :series="s.chart.series"
        :data="Object.values(s.chart.months).map((label, i) => ({ label, value: VISITORS[i] }))"
      />
    </div>
  </PreviewSection>
</template>
