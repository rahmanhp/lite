"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Chart } from "@/components/ui/chart";
import { CodeBlock } from "@/components/ui/code-block";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { preview as copy } from "@/content/preview";
import { PreviewRow, PreviewSection } from "./preview-ui";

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
  { key: "invoice", header: s.table.columns.invoice, cell: (row) => <span className="font-semibold">{row.id}</span>, sortValue: (row) => row.id },
  {
    key: "status",
    header: s.table.columns.status,
    cell: (row) => <Badge variant={BADGE[row.status]}>{s.table.statuses[row.status]}</Badge>,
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
export function DataPreview() {
  return (
    <>
      <PreviewSection id="table" title={s.table.title}>
        <Table containerClassName="max-w-140">
          <TableCaption>{s.table.caption}</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>{s.table.columns.invoice}</TableHead>
              <TableHead className="w-30">{s.table.columns.status}</TableHead>
              <TableHead className="text-right">{s.table.columns.amount}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {INVOICES.slice(0, 3).map((row) => (
              <TableRow key={row.id}>
                <TableCell className="font-semibold">{row.id}</TableCell>
                <TableCell>
                  <Badge variant={BADGE[row.status]}>{s.table.statuses[row.status]}</Badge>
                </TableCell>
                <TableCell className="text-right">{money.format(row.amount)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </PreviewSection>

      <PreviewSection id="data-table" title={s.dataTable.title}>
        <DataTable
          className="max-w-150"
          columns={COLUMNS}
          rows={INVOICES}
          getRowId={(row) => row.id}
          searchText={(row) => `${row.id} ${s.table.statuses[row.status]}`}
          pageSize={3}
          toolbar={
            <Button variant="secondary" size="sm">
              {s.dataTable.filter}
            </Button>
          }
          labels={{
            search: s.dataTable.search,
            selectAll: s.dataTable.selectAll,
            selectRow: (id) => `${s.dataTable.selectRow} ${id}`,
            selected: (count, total) => `${count} ${s.dataTable.selected} ${total} ${s.dataTable.selectedSuffix}`,
            previous: s.dataTable.previous,
            next: s.dataTable.next,
            empty: s.dataTable.empty,
          }}
        />
      </PreviewSection>

      <PreviewSection id="code-block" title={s.codeBlock.title}>
        <PreviewRow label={s.codeBlock.types.header}>
          <CodeBlock className="w-120 max-w-full" title={s.codeBlock.file} code={s.codeBlock.code} copyLabel={s.codeBlock.copy} copiedLabel={s.codeBlock.copied} />
        </PreviewRow>
        <PreviewRow label={s.codeBlock.types.plain}>
          <CodeBlock className="w-120 max-w-full" code={s.codeBlock.code} copyLabel={s.codeBlock.copy} copiedLabel={s.codeBlock.copied} />
        </PreviewRow>
      </PreviewSection>

      <PreviewSection id="chart" title={s.chart.title}>
        <div className="grid gap-6 md:grid-cols-2">
          {(["bar", "line"] as const).map((type) => (
            <Chart
              key={type}
              type={type}
              title={s.chart.visitors}
              series={s.chart.series}
              data={Object.values(s.chart.months).map((label, i) => ({ label, value: VISITORS[i] }))}
            />
          ))}
        </div>
      </PreviewSection>
    </>
  );
}
