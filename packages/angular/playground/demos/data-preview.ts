import { Component, input } from "@angular/core";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Chart } from "@/components/ui/chart";
import { CodeBlock } from "@/components/ui/code-block";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { preview as copy } from "@/content/preview";
import { PreviewRow } from "./preview-row";
import { PreviewSection } from "./preview-section";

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

@Component({
  selector: "app-status-badge",
  imports: [Badge],
  host: { class: "contents" },
  template: `<span liteBadge [variant]="BADGE[status()]">{{ s.table.statuses[status()] }}</span>`,
})
class StatusBadge {
  readonly status = input.required<Invoice["status"]>();
  protected readonly BADGE = BADGE;
  protected readonly s = s;
}

const COLUMNS: DataTableColumn<Invoice>[] = [
  {
    key: "invoice",
    header: s.table.columns.invoice,
    cell: (row) => ({ text: row.id, class: "font-semibold" }),
    sortValue: (row) => row.id,
  },
  {
    key: "status",
    header: s.table.columns.status,
    cell: (row) => ({ component: StatusBadge, inputs: { status: row.status } }),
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

@Component({
  selector: "app-data-preview",
  imports: [
    Badge,
    Button,
    Chart,
    CodeBlock,
    DataTable,
    PreviewRow,
    PreviewSection,
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  ],
  host: { class: "contents" },
  template: `
    <app-preview-section id="table" [title]="s.table.title">
      <div liteTable containerClassName="max-w-140">
        <caption liteTableCaption>
          {{
            s.table.caption
          }}
        </caption>
        <thead liteTableHeader>
          <tr liteTableRow>
            <th liteTableHead>{{ s.table.columns.invoice }}</th>
            <th liteTableHead class="w-30">{{ s.table.columns.status }}</th>
            <th liteTableHead class="text-right">{{ s.table.columns.amount }}</th>
          </tr>
        </thead>
        <tbody liteTableBody>
          @for (row of INVOICES.slice(0, 3); track row.id) {
            <tr liteTableRow>
              <td liteTableCell class="font-semibold">{{ row.id }}</td>
              <td liteTableCell>
                <span liteBadge [variant]="BADGE[row.status]">{{ s.table.statuses[row.status] }}</span>
              </td>
              <td liteTableCell class="text-right">{{ money.format(row.amount) }}</td>
            </tr>
          }
        </tbody>
      </div>
    </app-preview-section>
    <app-preview-section id="data-table" [title]="s.dataTable.title">
      <div
        liteDataTable
        class="max-w-150"
        [columns]="COLUMNS"
        [rows]="INVOICES"
        [getRowId]="(row) => row.id"
        [searchText]="(row) => row.id + ' ' + (s.table.statuses[row.status])"
        [pageSize]="3"
        [labels]="{ search: s.dataTable.search, selectAll: s.dataTable.selectAll, selectRow: (id) => s.dataTable.selectRow + ' ' + id, selected: (count, total) => count + ' ' + s.dataTable.selected + ' ' + total + ' ' + s.dataTable.selectedSuffix, previous: s.dataTable.previous, next: s.dataTable.next, empty: s.dataTable.empty, }"
        [toolbar]="toolbarContent"
      >
        <ng-template #toolbarContent>
          <button liteButton variant="secondary" size="sm">{{ s.dataTable.filter }}</button>
        </ng-template>
      </div>
    </app-preview-section>
    <app-preview-section id="code-block" [title]="s.codeBlock.title">
      <app-preview-row [label]="s.codeBlock.types.header">
        <figure
          liteCodeBlock
          class="w-120 max-w-full"
          [title]="s.codeBlock.file"
          [code]="s.codeBlock.code"
          [copyLabel]="s.codeBlock.copy"
          [copiedLabel]="s.codeBlock.copied"
        ></figure>
      </app-preview-row>
      <app-preview-row [label]="s.codeBlock.types.plain">
        <figure
          liteCodeBlock
          class="w-120 max-w-full"
          [code]="s.codeBlock.code"
          [copyLabel]="s.codeBlock.copy"
          [copiedLabel]="s.codeBlock.copied"
        ></figure>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="chart" [title]="s.chart.title">
      <div class="grid gap-6 md:grid-cols-2">
        @for (type of ["bar", "line"]; track type) {
          <figure
            liteChart
            [type]="type"
            [title]="s.chart.visitors"
            [series]="s.chart.series"
            [data]="Object.values(s.chart.months).map((label, i) => ({ label: label, value: VISITORS[i] }))"
          ></figure>
        }
      </div>
    </app-preview-section>
  `,
})
export class DataPreview {
  protected readonly s = s;
  protected readonly INVOICES = INVOICES;
  protected readonly BADGE = BADGE;
  protected readonly money = money;
  protected readonly COLUMNS = COLUMNS;
  protected readonly Object = Object;
  protected readonly VISITORS = VISITORS;
}
