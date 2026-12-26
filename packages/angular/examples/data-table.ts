import { Component } from "@angular/core";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";

const columns: DataTableColumn<Invoice>[] = [
  { key: "id", header: "Invoice", cell: (row) => row.id, sortValue: (row) => row.id },
  { key: "amount", header: "Amount", cell: (row) => money.format(row.amount), align: "end" },
];

@Component({
  selector: "app-example",
  imports: [DataTable],
  template: `
    <div liteDataTable [columns]="columns" [rows]="invoices" [getRowId]="(row) => row.id" [pageSize]="10" [labels]="labels"></div>
  `,
})
export class Example {
  protected readonly columns = columns;
}
