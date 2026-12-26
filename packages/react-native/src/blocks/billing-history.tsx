import { DownloadStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Billing history",
  next: "Next payment: $144.00 on 1 January 2027",
  year: "Year",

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
      <Box divide radius="card" border bg="bg" role="list">
        {content.invoices
          .filter((invoice) => invoice.year === year)
          .map((invoice) => (
            <Box key={invoice.date} row align="center" gap={2} py={3} pl={4} pr={2}>
              <Box flex gap={0.5}>
                <Text variant="small" weight="medium">
                  {invoice.date}
                </Text>
                <Text variant="caption" color="fgMuted">
                  {invoice.description}
                </Text>
                {invoice.status === "failed" && (
                  <Button mt={2} self="start" size="sm" variant="secondary" aria-label={content.retryName(invoice.date)}>
                    {content.retry}
                  </Button>
                )}
              </Box>
              <Box align="end" gap={1}>
                <Text variant="small" tabular>
                  {money.format(invoice.amount)}
                </Text>
                <Badge self="end" variant={TONES[invoice.status]}>
                  {content.statuses[invoice.status]}
                </Badge>
              </Box>
              <IconButton size="sm" aria-label={content.download(invoice.date)}>
                <DownloadStrokeIcon />
              </IconButton>
            </Box>
          ))}
      </Box>
    </Box>
  );
}
