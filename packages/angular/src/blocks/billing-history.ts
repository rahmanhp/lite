import { Component, signal } from "@angular/core";
import { downloadStrokeIcon } from "@liteds/icons-angular";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";

/** Example content: replace it with your own. */
const content = {
  title: "Billing history",
  next: "Next payment: $144.00 on 1 January 2027",
  year: "Year",
  columns: { date: "Date", description: "Description", status: "Status", amount: "Amount", download: "Download" },
  statuses: { paid: "Paid", failed: "Failed", refunded: "Refunded" },
  download: (date: string) => `Download the invoice of ${date}`,
  retry: "Pay now",
  retryName: (date: string) => `Pay now, invoice of ${date}`,
  invoices: [
    { year: "2026", date: "1 December 2026", description: "Team, 12 seats", status: "failed", amount: 144 },
    { year: "2026", date: "1 November 2026", description: "Team, 12 seats", status: "paid", amount: 144 },
    { year: "2026", date: "1 October 2026", description: "Team, 10 seats", status: "paid", amount: 120 },
    { year: "2025", date: "1 December 2025", description: "Team, 8 seats", status: "refunded", amount: 96 },
    { year: "2025", date: "1 November 2025", description: "Team, 8 seats", status: "paid", amount: 96 },
  ],
} as const;

const TONES = { paid: "success", failed: "danger", refunded: "secondary" } as const;

const YEARS = [...new Set(content.invoices.map((invoice) => invoice.year))];

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** Past invoices by year with a download for each, the next payment, and a way to pay one that failed. */
@Component({
  selector: "app-billing-history",
  imports: [
    Badge,
    Button,
    Icon,
    IconButton,
    Portal,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  ],
  host: { class: "contents" },
  template: `
    <div class="flex w-full flex-col gap-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
          <p class="text-small text-fg-muted">{{ content.next }}</p>
        </div>
        <ng-container liteSelect [(value)]="year">
          <button liteSelectTrigger size="sm" [aria-label]="content.year" class="w-28">
            <span liteSelectValue></span>
          </button>
          <div *litePortal liteSelectContent>
            @for (value of YEARS; track value) {
              <div liteSelectItem [value]="value">{{ value }}</div>
            }
          </div>
        </ng-container>
      </div>
      <div liteTable>
        <thead liteTableHeader>
          <tr liteTableRow>
            <th liteTableHead>{{ content.columns.date }}</th>
            <th liteTableHead>{{ content.columns.description }}</th>
            <th liteTableHead>{{ content.columns.status }}</th>
            <th liteTableHead class="text-right">{{ content.columns.amount }}</th>
            <th liteTableHead class="w-12">
              <span class="sr-only">{{ content.columns.download }}</span>
            </th>
          </tr>
        </thead>
        <tbody liteTableBody>
          @for (invoice of content.invoices.filter((invoice) => invoice.year === year()); track invoice.date) {
            <tr liteTableRow>
              <td liteTableCell class="font-medium whitespace-nowrap">{{ invoice.date }}</td>
              <td liteTableCell class="whitespace-nowrap text-fg-muted">{{ invoice.description }}</td>
              <td liteTableCell>
                <span class="flex items-center gap-2">
                  <span liteBadge [variant]="TONES[invoice.status]">{{ content.statuses[invoice.status] }}</span>
                  @if (invoice.status === "failed") {
                    <button liteButton size="sm" variant="secondary" [aria-label]="content.retryName(invoice.date)">
                      {{ content.retry }}
                    </button>
                  }
                </span>
              </td>
              <td liteTableCell class="text-right tabular-nums">{{ money.format(invoice.amount) }}</td>
              <td liteTableCell>
                <button liteIconButton size="sm" [aria-label]="content.download(invoice.date)">
                  <svg [liteIcon]="downloadStrokeIcon"></svg>
                </button>
              </td>
            </tr>
          }
        </tbody>
      </div>
    </div>
  `,
})
export class BillingHistory {
  protected readonly year = signal<string>(YEARS[0]);
  protected readonly content = content;
  protected readonly YEARS = YEARS;
  protected readonly TONES = TONES;
  protected readonly money = money;
  protected readonly downloadStrokeIcon = downloadStrokeIcon;
}
