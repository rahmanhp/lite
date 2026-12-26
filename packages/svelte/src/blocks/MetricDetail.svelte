<script lang="ts">
  import { AreaChart } from "@/components/ui/area-chart";
  import { Badge } from "@/components/ui/badge";
  import { Card } from "@/components/ui/card";
  import { PageHeader, PageHeaderBack } from "@/components/ui/page-header";
  import { Progress } from "@/components/ui/progress";
  import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

  /** Example content: replace it with your own. */
  const content = {
    back: "All numbers",
    title: "Monthly revenue",
    value: "$48,200",
    change: "+14% in a month",
    about: "What customers pay each month for their plans, without taxes and one-time payments.",
    chart: "Revenue, last 8 months",
    target: "Target",
    actual: "Revenue",
    split: "What it is made of",
    splits: {
      plan: {
        label: "By plan",
        rows: [
          ["Team", 24100],
          ["Business", 17600],
          ["Starter", 6500],
        ],
      },
      country: {
        label: "By country",
        rows: [
          ["Indonesia", 19800],
          ["Singapore", 14300],
          ["Malaysia", 8900],
          ["Other", 5200],
        ],
      },
    },
    changes: "Why it changed",
    reasons: [
      { label: "New customers", value: 5200 },
      { label: "Bigger plans", value: 2900 },
      { label: "Smaller plans", value: -700 },
      { label: "Customers who left", value: -1500 },
    ],
    sum: "Together",
  } as const;

  const MONTHS = ["May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const REVENUE = [30100, 32400, 33900, 35200, 38800, 40100, 42300, 48200];

  const TARGET = [30000, 32000, 34000, 36000, 38000, 40000, 43000, 46000];

  const TOTAL = 48200;

  const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

  const signed = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0, signDisplay: "always" });

  const share = new Intl.NumberFormat("en-US", { style: "percent" });

  /** One number in full: what it means, its trend against the target, its parts, and why it moved. */

  let split = $state<string>("plan");
</script>

<div class="flex w-full max-w-220 flex-col gap-4 @container">
  <PageHeader as="h2" title={content.title} description={content.about}>
    {#snippet nav()}
      <PageHeaderBack href="#">
        {content.back}
      </PageHeaderBack>
    {/snippet}
  </PageHeader>
  <p class="flex flex-wrap items-center gap-3">
    <span class="text-h2 font-semibold">{content.value}</span>
    <Badge variant="success">
      {content.change}
    </Badge>
  </p>
  <AreaChart
    class="max-w-none"
    title={content.chart}
    series={[content.actual, content.target]}
    format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
    height={220}
    data={MONTHS.map((label, i) => ({ label, values: [REVENUE[i], TARGET[i]] }))}
  />
  <div class="grid gap-4 @md:grid-cols-2">
    <Card>
      <h3 class="text-small font-semibold">{content.split}</h3>
      <Tabs bind:value={split}>
        <TabsList variant="pill" aria-label={content.split}>
          {#each Object.entries(content.splits) as [id, one] (id)}
            <TabsTrigger value={id}>
              {one.label}
            </TabsTrigger>
          {/each}
        </TabsList>
        {#each Object.entries(content.splits) as [id, one] (id)}
          <TabsContent value={id}>
            <ul class="flex flex-col gap-4">
              {#each one.rows as [label, value] (label)}
                <li class="flex flex-col gap-1.5">
                  <span class="flex justify-between gap-3 text-small">
                    <span>{label}</span>
                    <span class="text-fg-muted tabular-nums">{money.format(value)} · {share.format(value / TOTAL)}</span>
                  </span>
                  <Progress aria-hidden="true" value={(value / TOTAL) * 100} />
                </li>
              {/each}
            </ul>
          </TabsContent>
        {/each}
      </Tabs>
    </Card>
    <Card>
      <h3 class="text-small font-semibold">{content.changes}</h3>
      <dl class="flex flex-col text-small">
        {#each content.reasons as reason (reason.label)}
          <div class="flex justify-between gap-3 border-b border-line py-2.5 first:pt-0">
            <dt class="text-fg-muted">{reason.label}</dt>
            <dd class="font-medium tabular-nums">{signed.format(reason.value)}</dd>
          </div>
        {/each}
        <div class="flex justify-between gap-3 pt-2.5 font-semibold">
          <dt>{content.sum}</dt>
          <dd class="tabular-nums">{signed.format(content.reasons.reduce((total, reason) => total + reason.value, 0))}</dd>
        </div>
      </dl>
    </Card>
  </div>
</div>
