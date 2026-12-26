import { useState } from "react";
import { AreaChart } from "@/components/ui/area-chart";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Pressable } from "@/components/ui/pressable";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Compare periods",
  now: "December 2026",
  with: "Compare with",
  periods: { month: "November 2026", year: "December 2025" },
  metric: "Number",
  short: { now: "Now", before: "Before", change: "Change" },
  hint: "Choose a row to see it in the chart.",
  weeks: ["Week 1", "Week 2", "Week 3", "Week 4"],
} as const;
type Compare = keyof typeof content.periods;

type Metric = {
  id: string;
  label: string;
  format: Intl.NumberFormatOptions;
  lowerIsBetter?: boolean;
  total: (weeks: number[]) => number;
  now: number[];
  month: number[];
  year: number[];
};
const usd: Intl.NumberFormatOptions = { style: "currency", currency: "USD", maximumFractionDigits: 0 };
const sum = (weeks: number[]) => weeks.reduce((total, week) => total + week, 0);
const average = (weeks: number[]) => sum(weeks) / weeks.length;
const METRICS: Metric[] = [
  {
    id: "revenue",
    label: "Revenue",
    format: usd,
    total: sum,
    now: [11200, 12400, 14100, 10500],
    month: [10100, 10600, 11200, 10400],
    year: [7800, 8300, 9600, 7100],
  },
  {
    id: "orders",
    label: "Orders",
    format: {},
    total: sum,
    now: [310, 342, 398, 286],
    month: [298, 305, 322, 300],
    year: [240, 251, 290, 214],
  },
  {
    id: "basket",
    label: "Average order",
    format: { ...usd, maximumFractionDigits: 2 },
    total: average,
    now: [36.13, 36.26, 35.43, 36.71],
    month: [33.89, 34.75, 34.78, 34.67],
    year: [32.5, 33.07, 33.1, 33.18],
  },
  {
    id: "returns",
    label: "Returns",
    format: {},
    lowerIsBetter: true,
    total: sum,
    now: [14, 17, 21, 18],
    month: [16, 15, 14, 15],
    year: [15, 19, 22, 17],
  },
];
const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" });

/** This month next to another one: every number with its change, and the chosen one week by week. */
export function PeriodComparison() {
  const [compare, setCompare] = useState<Compare>("month");
  const [selected, setSelected] = useState(METRICS[0].id);
  const metric = METRICS.find((one) => one.id === selected) ?? METRICS[0];
  return (
    <Box w="100%" maxW={880} gap={4}>
      <Box row wrap align="end" justify="between" gap={3}>
        <Box shrink>
          <Text variant="h4">{content.title}</Text>
          <Text variant="small" color="fgMuted">
            {content.now}
          </Text>
        </Box>
        <Select value={compare} onValueChange={(value) => setCompare(value as Compare)}>
          <SelectTrigger w={176} size="sm" aria-label={content.with}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(content.periods).map(([id, label]) => (
              <SelectItem key={id} value={id}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Box>
      <AreaChart
        title={metric.label}
        series={[content.now, content.periods[compare]]}
        format={metric.format}
        data={content.weeks.map((label, i) => ({ label, values: [metric.now[i], metric[compare][i]] }))}
      />
      <Text variant="caption" color="fgMuted">
        {content.hint}
      </Text>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{content.metric}</TableHead>
            <TableHead textAlign="end">{content.short.now}</TableHead>
            <TableHead textAlign="end">{content.short.change}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {METRICS.map((one) => {
            const write = new Intl.NumberFormat("en-US", one.format);
            const [now, before] = [one.total(one.now), one.total(one[compare])];
            const change = now / before - 1;
            const good = one.lowerIsBetter ? change < 0 : change > 0;
            return (
              <TableRow key={one.id} bg={one.id === selected ? "primarySubtle" : undefined}>
                <TableCell>
                  <Pressable radius="sm" aria-pressed={one.id === selected} onPress={() => setSelected(one.id)}>
                    <Text variant="small" weight="medium">
                      {one.label}
                    </Text>
                  </Pressable>
                </TableCell>
                <TableCell textAlign="end">
                  <Text align="right" tabular variant="small">
                    {write.format(now)}
                  </Text>
                </TableCell>
                <TableCell textAlign="end">
                  <Badge variant={good ? "success" : "danger"} self="center">
                    {percent.format(change)}
                  </Badge>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Box>
  );
}
