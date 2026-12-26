import { Component, type TemplateRef } from "@angular/core";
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

const columns = (status: TemplateRef<unknown>): DataTableColumn<Invoice>[] => [
  {
    key: "invoice",
    header: content.columns.invoice,
    cell: (row) => ({ text: row.id, class: "font-semibold" }),
    sortValue: (row) => row.id,
  },
  {
    key: "status",
    header: content.columns.status,
    cell: (row) => ({ template: status, context: { row } }),
    className: "w-30",
  },
  { key: "amount", header: content.columns.amount, cell: (row) => money.format(row.amount), sortValue: (row) => row.amount, align: "end" },
];

@Component({
  selector: "app-invoice-table",
  imports: [Badge, Button, DataTable],
  host: { class: "contents" },
  template: `
    <div
      liteDataTable
      class="w-full"
      [columns]="columns(statusCell)"
      [rows]="INVOICES"
      [getRowId]="(row) => row.id"
      [searchText]="(row) => row.id + ' ' + (content.statuses[row.status])"
      [pageSize]="3"
      [labels]="{
        search: content.search,
        selectAll: content.selectAll,
        selectRow: content.selectRow,
        selected: content.selected,
        previous: content.previous,
        next: content.next,
        empty: content.empty,
      }"
      [toolbar]="toolbarContent"
    >
      <ng-template #toolbarContent>
        <button liteButton variant="secondary" size="sm">{{ content.filter }}</button>
      </ng-template>
    </div>
    <ng-template #statusCell let-row="row"
      ><span liteBadge [variant]="badge(row)">{{ label(row) }}</span></ng-template
    >
  `,
})
export class InvoiceTable {
  protected readonly columns = columns;
  protected readonly INVOICES = INVOICES;
  protected readonly badge = (row: Invoice) => BADGE[row.status];
  protected readonly label = (row: Invoice) => content.statuses[row.status];
  protected readonly content = content;
}
