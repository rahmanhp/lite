<script lang="ts">
  import { DownloadStrokeIcon } from "@liteds/icons-svelte";
  import { Badge } from "@/components/ui/badge";
  import { Button } from "@/components/ui/button";
  import { IconButton } from "@/components/ui/icon-button";
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
  import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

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

  let year = $state<string>(YEARS[0]);
</script>

<div class="flex w-full flex-col gap-4">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <div>
      <h2 class="text-h5 font-semibold">{content.title}</h2>
      <p class="text-small text-fg-muted">{content.next}</p>
    </div>
    <Select bind:value={year}>
      <SelectTrigger size="sm" aria-label={content.year} class="w-28">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {#each YEARS as value (value)}
          <SelectItem {value}>
            {value}
          </SelectItem>
        {/each}
      </SelectContent>
    </Select>
  </div>
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>
          {content.columns.date}
        </TableHead>
        <TableHead>
          {content.columns.description}
        </TableHead>
        <TableHead>
          {content.columns.status}
        </TableHead>
        <TableHead class="text-right">
          {content.columns.amount}
        </TableHead>
        <TableHead class="w-12">
          <span class="sr-only">{content.columns.download}</span>
        </TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {#each content.invoices.filter((invoice) => invoice.year === year) as invoice (invoice.date)}
        <TableRow>
          <TableCell class="font-medium whitespace-nowrap">
            {invoice.date}
          </TableCell>
          <TableCell class="whitespace-nowrap text-fg-muted">
            {invoice.description}
          </TableCell>
          <TableCell>
            <span class="flex items-center gap-2">
              <Badge variant={TONES[invoice.status]}>
                {content.statuses[invoice.status]}
              </Badge>
              {#if invoice.status === "failed"}
                <Button size="sm" variant="secondary" aria-label={content.retryName(invoice.date)}>
                  {content.retry}
                </Button>
              {/if}
            </span>
          </TableCell>
          <TableCell class="text-right tabular-nums">
            {money.format(invoice.amount)}
          </TableCell>
          <TableCell>
            <IconButton size="sm" aria-label={content.download(invoice.date)}>
              <DownloadStrokeIcon />
            </IconButton>
          </TableCell>
        </TableRow>
      {/each}
    </TableBody>
  </Table>
</div>
