/** @jsxImportSource preact */
import { useState } from "preact/compat";
import { AreaChart } from "@/components/ui/area-chart/preact";
import { Badge } from "@/components/ui/badge/preact";
import { Card } from "@/components/ui/card/preact";
import { PageHeader, PageHeaderBack } from "@/components/ui/page-header/preact";
import { Progress } from "@/components/ui/progress/preact";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs/preact";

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
    plan: { label: "By plan", rows: [["Team", 24100], ["Business", 17600], ["Starter", 6500]] },
    country: { label: "By country", rows: [["Indonesia", 19800], ["Singapore", 14300], ["Malaysia", 8900], ["Other", 5200]] },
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
export function MetricDetail() {
  const [split, setSplit] = useState<string>("plan");
  return (
    <div className="flex w-full max-w-220 flex-col gap-4 @container">
      <PageHeader as="h2" nav={<PageHeaderBack href="#">{content.back}</PageHeaderBack>} title={content.title} description={content.about} />
      <p className="flex flex-wrap items-center gap-3">
        <span className="text-h2 font-semibold">{content.value}</span>
        <Badge variant="success">{content.change}</Badge>
      </p>
      <AreaChart
        className="max-w-none"
        title={content.chart}
        series={[content.actual, content.target]}
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
        height={220}
        data={MONTHS.map((label, i) => ({ label, values: [REVENUE[i], TARGET[i]] }))}
      />
      <div className="grid gap-4 @md:grid-cols-2">
        <Card>
          <h3 className="text-small font-semibold">{content.split}</h3>
          <Tabs value={split} onValueChange={setSplit}>
            <TabsList variant="pill" aria-label={content.split}>
              {Object.entries(content.splits).map(([id, one]) => (
                <TabsTrigger key={id} value={id}>
                  {one.label}
                </TabsTrigger>
              ))}
            </TabsList>
            {Object.entries(content.splits).map(([id, one]) => (
              <TabsContent key={id} value={id}>
                <ul className="flex flex-col gap-4">
                  {one.rows.map(([label, value]) => (
                    <li key={label} className="flex flex-col gap-1.5">
                      <span className="flex justify-between gap-3 text-small">
                        <span>{label}</span>
                        <span className="text-fg-muted tabular-nums">
                          {money.format(value)} · {share.format(value / TOTAL)}
                        </span>
                      </span>
                      <Progress aria-hidden="true" value={(value / TOTAL) * 100} />
                    </li>
                  ))}
                </ul>
              </TabsContent>
            ))}
          </Tabs>
        </Card>
        <Card>
          <h3 className="text-small font-semibold">{content.changes}</h3>
          <dl className="flex flex-col text-small">
            {content.reasons.map((reason) => (
              <div key={reason.label} className="flex justify-between gap-3 border-b border-line py-2.5 first:pt-0">
                <dt className="text-fg-muted">{reason.label}</dt>
                <dd className="font-medium tabular-nums">{signed.format(reason.value)}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-3 pt-2.5 font-semibold">
              <dt>{content.sum}</dt>
              <dd className="tabular-nums">{signed.format(content.reasons.reduce((total, reason) => total + reason.value, 0))}</dd>
            </div>
          </dl>
        </Card>
      </div>
    </div>
  );
}
