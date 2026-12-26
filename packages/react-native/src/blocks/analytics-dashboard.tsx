import { useState } from "react";
import { AreaChart } from "@/components/ui/area-chart";
import { Box } from "@/components/ui/box";
import { Card } from "@/components/ui/card";
import { DonutChart } from "@/components/ui/donut-chart";
import { Sparkline } from "@/components/ui/sparkline";
import { Text } from "@/components/ui/text";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** Example content: replace it with your own. */
const content = {
  title: "Website",
  period: "Period",
  periods: { week: "7 days", month: "30 days", year: "12 months" },
  compared: "compared with the period before",
  chart: "Visitors",
  series: ["This period", "Period before"],
  sources: "Where people come from",
  visits: "Visits",
  pages: "Most visited pages",
  views: (count: string) => `${count} views`,
  stats: { visitors: "Visitors", signups: "Sign-ups", time: "Time on page", bounce: "Left at once" },
};
type Period = keyof typeof content.periods;
type Stat = { value: string; change: number; good: boolean; trend: number[] };

/** One set of numbers per period, so every card tells the same story. */
const DATA: Record<
  Period,
  {
    labels: string[];
    now: number[];
    before: number[];
    stats: Record<keyof typeof content.stats, Stat>;
    sources: [string, number][];
    pages: [string, number][];
  }
> = {
  week: {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    now: [820, 910, 880, 1040, 990, 610, 560],
    before: [760, 800, 840, 860, 900, 580, 540],
    stats: {
      visitors: { value: "5,810", change: 0.1, good: true, trend: [820, 910, 880, 1040, 990, 610, 560] },
      signups: { value: "142", change: 0.18, good: true, trend: [16, 19, 18, 25, 28, 17, 19] },
      time: { value: "2 min 10 s", change: -0.04, good: false, trend: [140, 138, 135, 131, 128, 126, 127] },
      bounce: { value: "38%", change: -0.06, good: true, trend: [42, 41, 41, 39, 38, 37, 37] },
    },
    sources: [
      ["Search", 2760],
      ["Direct", 1580],
      ["Social", 910],
      ["Email", 560],
    ],
    pages: [
      ["/", 3120],
      ["/pricing", 1840],
      ["/docs", 1410],
      ["/blog/dark-mode", 760],
    ],
  },
  month: {
    labels: ["26 Nov", "1 Dec", "6 Dec", "11 Dec", "16 Dec", "21 Dec", "25 Dec"],
    now: [3900, 4200, 4100, 4700, 5000, 5300, 5600],
    before: [3700, 3800, 4000, 3900, 4200, 4400, 4300],
    stats: {
      visitors: { value: "24,580", change: 0.12, good: true, trend: [3900, 4200, 4100, 4700, 5000, 5300, 5600] },
      signups: { value: "604", change: 0.08, good: true, trend: [78, 80, 84, 83, 89, 94, 96] },
      time: { value: "2 min 24 s", change: 0.05, good: true, trend: [132, 136, 134, 140, 143, 146, 150] },
      bounce: { value: "41%", change: 0.02, good: false, trend: [38, 39, 39, 40, 41, 41, 42] },
    },
    sources: [
      ["Search", 11800],
      ["Direct", 6640],
      ["Social", 3690],
      ["Email", 2450],
    ],
    pages: [
      ["/", 12900],
      ["/pricing", 7350],
      ["/docs", 6820],
      ["/blog/dark-mode", 3180],
    ],
  },
  year: {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    now: [14200, 15100, 16400, 16000, 17800, 18900, 18200, 19600, 21400, 22800, 24600, 25900],
    before: [9800, 10200, 11000, 11900, 12100, 12800, 12400, 13100, 13900, 14100, 14600, 14900],
    stats: {
      visitors: { value: "230,900", change: 0.53, good: true, trend: [142, 151, 164, 160, 178, 189, 182, 196, 214, 228, 246, 259] },
      signups: { value: "6,120", change: 0.41, good: true, trend: [360, 390, 410, 430, 470, 500, 480, 530, 570, 600, 640, 740] },
      time: { value: "2 min 18 s", change: 0.09, good: true, trend: [118, 120, 124, 127, 130, 133, 136, 138, 141, 143, 145, 148] },
      bounce: { value: "42%", change: -0.11, good: true, trend: [51, 50, 49, 47, 46, 44, 43, 42, 41, 40, 39, 38] },
    },
    sources: [
      ["Search", 113000],
      ["Direct", 58400],
      ["Social", 36900],
      ["Email", 22600],
    ],
    pages: [
      ["/", 121000],
      ["/pricing", 66200],
      ["/docs", 61900],
      ["/blog/dark-mode", 24800],
    ],
  },
};
const number = new Intl.NumberFormat("en-US");
const percent = new Intl.NumberFormat("en-US", { style: "percent", signDisplay: "exceptZero" });

/** The page people open every morning: one period on top changes the numbers, the trend, the sources and the pages. */
export function AnalyticsDashboard() {
  const [period, setPeriod] = useState<Period>("month");
  const data = DATA[period];
  return (
    <Box w="100%" maxW={1120}>
      <Box row wrap align="center" justify="between" gap={3}>
        <Text variant="h4">{content.title}</Text>
        <ToggleGroup size="sm" aria-label={content.period} value={period} onValueChange={(value) => value && setPeriod(value as Period)}>
          {(Object.keys(content.periods) as Period[]).map((id) => (
            <ToggleGroupItem key={id} value={id}>
              {content.periods[id]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Box>
      <Box mt={4} cols={2} gap={4}>
        {(Object.keys(content.stats) as (keyof typeof content.stats)[]).map((id) => {
          const stat = data.stats[id];
          return (
            <Card key={id} gap={1} p={4}>
              <Text variant="caption" color="fgMuted">
                {content.stats[id]}
              </Text>
              <Box gap={2}>
                <Text variant="h5" weight="semibold">
                  {stat.value}
                </Text>
                <Box row wrap align="center" justify="between" gapX={2} gapY={1}>
                  <Text variant="caption" weight="medium" color={stat.good ? "success" : "danger"}>
                    {percent.format(stat.change)}
                  </Text>
                  <Sparkline w={56} data={stat.trend} tone="muted" />
                </Box>
              </Box>
            </Card>
          );
        })}
      </Box>
      <AreaChart
        mt={4}
        title={content.chart}
        description={content.periods[period]}
        series={content.series}
        data={data.labels.map((label, i) => ({ label, values: [data.now[i], data.before[i]] }))}
      />
      <Box mt={4} gap={4}>
        <DonutChart title={content.sources} centerLabel={content.visits} data={data.sources.map(([label, value]) => ({ label, value }))} />
        <Card>
          <Text variant="small" weight="semibold" role="heading">
            {content.pages}
          </Text>
          <Box gap={4}>
            {data.pages.map(([page, views]) => (
              <Box key={page} gap={1.5}>
                <Box row justify="between" gap={3}>
                  <Text variant="small" truncate>
                    {page}
                  </Text>
                  <Text variant="small" color="fgMuted" tabular style={{ flexShrink: 0 }}>
                    {content.views(number.format(views))}
                  </Text>
                </Box>
                <Box h={6} radius="full" bg="muted" aria-hidden>
                  <Box h="100%" radius="full" bg="primary" style={{ width: `${(views / data.pages[0][1]) * 100}%` }}></Box>
                </Box>
              </Box>
            ))}
          </Box>
        </Card>
      </Box>
    </Box>
  );
}
