import { useState } from "react";
import { AreaChart } from "@/components/ui/area-chart";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Card } from "@/components/ui/card";
import { PageHeader, PageHeaderBack } from "@/components/ui/page-header";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Text } from "@/components/ui/text";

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
export function MetricDetail() {
  const [split, setSplit] = useState<string>("plan");
  return (
    <Box w="100%" maxW={880} gap={4}>
      <PageHeader as="h2" nav={<PageHeaderBack>{content.back}</PageHeaderBack>} title={content.title} description={content.about} />
      <Box row wrap align="center" gap={3}>
        <Text variant="h2" weight="semibold">
          {content.value}
        </Text>
        <Badge variant="success" self="center">
          {content.change}
        </Badge>
      </Box>
      <AreaChart
        title={content.chart}
        series={[content.actual, content.target]}
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
        height={220}
        data={MONTHS.map((label, i) => ({ label, values: [REVENUE[i], TARGET[i]] }))}
      />
      <Box gap={4}>
        <Card>
          <Text variant="small" weight="semibold" role="heading">
            {content.split}
          </Text>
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
                <Box gap={4}>
                  {one.rows.map(([label, value]) => (
                    <Box key={label} gap={1.5}>
                      <Box row justify="between" gap={3}>
                        <Text variant="small">{label}</Text>
                        <Text variant="small" color="fgMuted" tabular>
                          {money.format(value)} · {share.format(value / TOTAL)}
                        </Text>
                      </Box>
                      <Progress aria-hidden value={(value / TOTAL) * 100} />
                    </Box>
                  ))}
                </Box>
              </TabsContent>
            ))}
          </Tabs>
        </Card>
        <Card>
          <Text variant="small" weight="semibold" role="heading">
            {content.changes}
          </Text>
          <Box>
            {content.reasons.map((reason) => (
              <Box key={reason.label} row justify="between" gap={3} borderBottom py={2.5}>
                <Text variant="small" color="fgMuted">
                  {reason.label}
                </Text>
                <Text variant="small" weight="medium" tabular>
                  {signed.format(reason.value)}
                </Text>
              </Box>
            ))}
            <Box row justify="between" gap={3} pt={2.5}>
              <Text variant="small" weight="semibold">
                {content.sum}
              </Text>
              <Text variant="small" weight="semibold" tabular>
                {signed.format(content.reasons.reduce((total, reason) => total + reason.value, 0))}
              </Text>
            </Box>
          </Box>
        </Card>
      </Box>
    </Box>
  );
}
