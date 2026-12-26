/** @jsxImportSource preact */
import { downloadStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Badge } from "@/components/ui/badge/preact";
import { Button } from "@/components/ui/button/preact";
import { IconButton } from "@/components/ui/icon-button/preact";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select/preact";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table/preact";
import { createIcon } from "@/lib/icon";

const DownloadStrokeIcon = createIcon(downloadStrokeIcon);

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
export function BillingHistory() {
  const [year, setYear] = useState<string>(YEARS[0]);
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-h5 font-semibold">{content.title}</h2>
          <p className="text-small text-fg-muted">{content.next}</p>
        </div>
        <Select value={year} onValueChange={setYear}>
          <SelectTrigger size="sm" aria-label={content.year} className="w-28">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {YEARS.map((value) => (
              <SelectItem key={value} value={value}>
                {value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{content.columns.date}</TableHead>
            <TableHead>{content.columns.description}</TableHead>
            <TableHead>{content.columns.status}</TableHead>
            <TableHead className="text-right">{content.columns.amount}</TableHead>
            <TableHead className="w-12">
              <span className="sr-only">{content.columns.download}</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {content.invoices
            .filter((invoice) => invoice.year === year)
            .map((invoice) => (
              <TableRow key={invoice.date}>
                <TableCell className="font-medium whitespace-nowrap">{invoice.date}</TableCell>
                <TableCell className="whitespace-nowrap text-fg-muted">{invoice.description}</TableCell>
                <TableCell>
                  <span className="flex items-center gap-2">
                    <Badge variant={TONES[invoice.status]}>{content.statuses[invoice.status]}</Badge>
                    {invoice.status === "failed" && (
                      <Button size="sm" variant="secondary" aria-label={content.retryName(invoice.date)}>
                        {content.retry}
                      </Button>
                    )}
                  </span>
                </TableCell>
                <TableCell className="text-right tabular-nums">{money.format(invoice.amount)}</TableCell>
                <TableCell>
                  <IconButton size="sm" aria-label={content.download(invoice.date)}>
                    <DownloadStrokeIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
        </TableBody>
      </Table>
    </div>
  );
}
