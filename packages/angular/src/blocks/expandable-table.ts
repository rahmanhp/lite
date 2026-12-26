import { Component, signal } from "@angular/core";
import { chevronRightStrokeIcon } from "@liteds/icons-angular";
import { Badge } from "@/components/ui/badge";
import { IconButton } from "@/components/ui/icon-button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  columns: { details: "Details", order: "Order", customer: "Customer", status: "Status", total: "Total" },
  toggle: (order: string) => `Items of ${order}`,
  items: "Items",
  statuses: { sent: "Sent", packing: "Packing" },
  orders: [
    {
      id: "LT-2041",
      customer: "Studio Biru",
      status: "packing",
      items: [
        { name: "Notebook, A5", count: 4, price: 12 },
        { name: "Pen, black", count: 10, price: 2 },
      ],
    },
    { id: "LT-2040", customer: "Kopi Nusantara", status: "sent", items: [{ name: "Poster, 50 by 70", count: 1, price: 35 }] },
    {
      id: "LT-2039",
      customer: "Rute Timur",
      status: "sent",
      items: [
        { name: "Sticker set", count: 3, price: 6 },
        { name: "Tote bag", count: 2, price: 18 },
      ],
    },
  ],
} as const;

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** A table whose rows open to show what is inside, so the overview stays short. */
@Component({
  selector: "app-expandable-table",
  imports: [Badge, Icon, IconButton, Table, TableBody, TableCell, TableHead, TableHeader, TableRow],
  host: { class: "contents" },
  template: `
    <div liteTable>
      <thead liteTableHeader>
        <tr liteTableRow>
          <th liteTableHead class="w-12">
            <span class="sr-only">{{ content.columns.details }}</span>
          </th>
          <th liteTableHead>{{ content.columns.order }}</th>
          <th liteTableHead>{{ content.columns.customer }}</th>
          <th liteTableHead>{{ content.columns.status }}</th>
          <th liteTableHead class="text-right">{{ content.columns.total }}</th>
        </tr>
      </thead>
      <tbody liteTableBody>
        @for (order of content.orders; track order.id) {
          <tr liteTableRow>
            <td liteTableCell>
              <button
                liteIconButton
                size="sm"
                [aria-label]="content.toggle(order.id)"
                [aria-expanded]="open().includes(order.id)"
                [aria-controls]="open().includes(order.id) ? 'items-' + order.id : undefined"
                (click)="open.set(open().includes(order.id) ? open().filter((id) => id !== order.id) : [...open(), order.id])"
              >
                <svg
                  [liteIcon]="chevronRightStrokeIcon"
                  [class]="cn('transition-transform', open().includes(order.id) &amp;&amp; 'rotate-90')"
                ></svg>
              </button>
            </td>
            <td liteTableCell class="font-medium">{{ order.id }}</td>
            <td liteTableCell class="text-fg-muted">{{ order.customer }}</td>
            <td liteTableCell>
              <span liteBadge [variant]="order.status === 'sent' ? 'success' : 'secondary'">{{ content.statuses[order.status] }}</span>
            </td>
            <td liteTableCell class="text-right tabular-nums">
              {{ money.format(order.items.reduce((sum, item) => sum + item.count * item.price, 0)) }}
            </td>
          </tr>
          @if (open().includes(order.id)) {
            <tr liteTableRow [attr.id]="'items-' + order.id" class="bg-surface hover:bg-surface">
              <td liteTableCell></td>
              <td liteTableCell colspan="4">
                <ul [attr.aria-label]="content.items" class="flex flex-col gap-2 py-1">
                  @for (item of order.items; track item.name) {
                    <li class="flex justify-between gap-4">
                      <span
                        >{{ item.name }}&ngsp;<span class="text-fg-muted">× {{ item.count }}</span>
                      </span>
                      <span class="tabular-nums">{{ money.format(item.count * item.price) }}</span>
                    </li>
                  }
                </ul>
              </td>
            </tr>
          }
        }
      </tbody>
    </div>
  `,
})
export class ExpandableTable {
  protected readonly open = signal<readonly string[]>([content.orders[0].id]);
  protected readonly content = content;
  protected readonly chevronRightStrokeIcon = chevronRightStrokeIcon;
  protected readonly cn = cn;
  protected readonly money = money;
}
