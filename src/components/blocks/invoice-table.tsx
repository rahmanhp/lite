"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { blocks } from "@/content/blocks";

const t = blocks.invoices;

type Invoice = { id: string; status: keyof typeof t.statuses; amount: number };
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
  { key: "invoice", header: t.columns.invoice, cell: (row) => <span className="font-semibold">{row.id}</span>, sortValue: (row) => row.id },
  { key: "status", header: t.columns.status, cell: (row) => <Badge variant={BADGE[row.status]}>{t.statuses[row.status]}</Badge>, className: "w-30" },
  { key: "amount", header: t.columns.amount, cell: (row) => money.format(row.amount), sortValue: (row) => row.amount, align: "end" },
];

/** The latest records with search, status and paging. */
export function InvoiceTable() {
  return (
    <DataTable
      className="w-full"
      columns={COLUMNS}
      rows={INVOICES}
      getRowId={(row) => row.id}
      searchText={(row) => `${row.id} ${t.statuses[row.status]}`}
      pageSize={3}
      toolbar={
        <Button variant="secondary" size="sm">
          {t.filter}
        </Button>
      }
      labels={{
        search: t.search,
        selectAll: t.selectAll,
        selectRow: t.selectRow,
        selected: t.selected,
        previous: t.previous,
        next: t.next,
        empty: t.empty,
      }}
    />
  );
}
