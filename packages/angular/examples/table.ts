import { Component } from "@angular/core";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

@Component({
  selector: "app-example",
  imports: [Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow],
  template: `
    <div liteTable>
      <caption liteTableCaption>
        Recent invoices
      </caption>
      <thead liteTableHeader>
        <tr liteTableRow>
          <th liteTableHead>Invoice</th>
          <th liteTableHead class="text-right">Amount</th>
        </tr>
      </thead>
      <tbody liteTableBody>
        <tr liteTableRow>
          <td liteTableCell>INV-1024</td>
          <td liteTableCell class="text-right">$250.00</td>
        </tr>
      </tbody>
    </div>
  `,
})
export class Example {}
