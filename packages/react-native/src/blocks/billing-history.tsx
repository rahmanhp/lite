import { DownloadStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Text } from "@/components/ui/text";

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
    <Box w="100%" gap={4}>
      <Box row wrap align="center" justify="between" gap={3}>
        <Box shrink>
          <Text variant="h5">{content.title}</Text>
          <Text variant="small" color="fgMuted">
            {content.next}
          </Text>
        </Box>
        <Select value={year} onValueChange={setYear}>
          <SelectTrigger w={112} size="sm" aria-label={content.year}>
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
      </Box>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{content.columns.date}</TableHead>
            <TableHead>{content.columns.description}</TableHead>
            <TableHead>{content.columns.status}</TableHead>
            <TableHead textAlign="end">{content.columns.amount}</TableHead>
            <TableHead w={48} />
          </TableRow>
        </TableHeader>
        <TableBody>
          {content.invoices
            .filter((invoice) => invoice.year === year)
            .map((invoice) => (
              <TableRow key={invoice.date}>
                <TableCell>
                  <Text weight="medium" variant="small">
                    {invoice.date}
                  </Text>
                </TableCell>
                <TableCell>
                  <Text color="fgMuted" variant="small">
                    {invoice.description}
                  </Text>
                </TableCell>
                <TableCell>
                  <Box row align="center" gap={2} shrink>
                    <Badge variant={TONES[invoice.status]} self="center">
                      {content.statuses[invoice.status]}
                    </Badge>
                    {invoice.status === "failed" && (
                      <Button size="sm" variant="secondary" aria-label={content.retryName(invoice.date)}>
                        {content.retry}
                      </Button>
                    )}
                  </Box>
                </TableCell>
                <TableCell textAlign="end">
                  <Text align="right" tabular variant="small">
                    {money.format(invoice.amount)}
                  </Text>
                </TableCell>
                <TableCell>
                  <IconButton size="sm" aria-label={content.download(invoice.date)}>
                    <DownloadStrokeIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
        </TableBody>
      </Table>
    </Box>
  );
}
