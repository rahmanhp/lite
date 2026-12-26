import { Box } from "@/components/ui/box";
import { Chart } from "@/components/ui/chart";
import { AreaChart } from "@/components/ui/area-chart";
import { BarChart } from "@/components/ui/bar-chart";
import { DonutChart } from "@/components/ui/donut-chart";
import { Sparkline } from "@/components/ui/sparkline";
import { RadarChart } from "@/components/ui/radar-chart";
import { RadialChart } from "@/components/ui/radial-chart";
import { ScatterChart } from "@/components/ui/scatter-chart";
import { Heatmap } from "@/components/ui/heatmap";
import { FunnelChart } from "@/components/ui/funnel-chart";
import { GaugeChart } from "@/components/ui/gauge-chart";
import { Treemap } from "@/components/ui/treemap";
import { WaterfallChart } from "@/components/ui/waterfall-chart";
import { SankeyChart } from "@/components/ui/sankey-chart";
import { CandlestickChart } from "@/components/ui/candlestick-chart";
import { BulletChart } from "@/components/ui/bullet-chart";
import { BoxPlot } from "@/components/ui/box-plot";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
const byMonth = (...series: number[][]) => months.map((label, i) => ({ label, values: series.map((values) => values[i]) }));
const usd = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;

const demo = {
  area: { title: "Visitors", description: "January to June", series: ["This year"], data: byMonth([4200, 5100, 4800, 6400, 7100, 8300]) },
  areaTwo: {
    title: "Visitors",
    description: "January to June",
    series: ["This year", "Last year"],
    data: byMonth([4200, 5100, 4800, 6400, 7100, 8300], [3100, 3600, 3900, 4100, 4700, 5200]),
  },
  areaStacked: {
    title: "Visitors by device",
    stacked: true,
    series: ["Phone", "Computer", "Tablet"],
    data: byMonth([2100, 2700, 2600, 3500, 4000, 4900], [1600, 1800, 1700, 2200, 2400, 2600], [500, 600, 500, 700, 700, 800]),
  },
  bar: { title: "Orders", description: "New and returning customers", series: ["New", "Returning"], data: byMonth([42, 58, 51, 74, 66, 88], [31, 36, 44, 49, 57, 62]) },
  barStacked: {
    title: "Revenue by plan",
    layout: "stacked" as const,
    format: usd,
    series: ["Starter", "Team", "Business"],
    data: byMonth([2400, 2600, 2900, 3100, 3300, 3600], [4100, 4600, 4800, 5600, 6100, 6900], [1800, 1800, 2700, 2700, 3600, 4500]),
  },
  donut: {
    title: "Traffic sources",
    description: "Last 30 days",
    centerLabel: "Visits",
    data: [
      { label: "Search", value: 4820 },
      { label: "Direct", value: 2640 },
      { label: "Social", value: 1580 },
      { label: "Email", value: 960 },
    ],
  },
  sparkline: [12, 15, 13, 18, 17, 22, 21, 26, 24, 31],
  sparklineDown: [31, 29, 30, 26, 27, 22, 23, 18, 19, 15],
  stats: [
    { label: "Visitors", value: "8,300", change: "+17%", tone: "success" as const },
    { label: "Sign-ups", value: "412", change: "−9%", tone: "danger" as const },
  ],
  radar: {
    title: "Phone comparison",
    description: "Test scores out of 10",
    max: 10,
    series: ["Phone A", "Phone B"],
    data: [
      { label: "Camera", values: [9, 7] },
      { label: "Battery", values: [6, 9] },
      { label: "Screen", values: [8, 8] },
      { label: "Speed", values: [9, 6] },
      { label: "Price", values: [4, 8] },
    ],
  },
  radial: {
    title: "Storage",
    description: "Share of each limit in use",
    data: [
      { label: "Photos", value: 82 },
      { label: "Files", value: 56 },
      { label: "Mail", value: 31 },
    ],
  },
  scatter: {
    title: "Price and rating",
    xLabel: "Price",
    yLabel: "Rating",
    xFormat: usd,
    series: [
      {
        name: "Headphones",
        points: [
          { x: 39, y: 3.4 },
          { x: 59, y: 3.8 },
          { x: 89, y: 4.1 },
          { x: 119, y: 4.0 },
          { x: 149, y: 4.4 },
          { x: 199, y: 4.6 },
          { x: 249, y: 4.5 },
        ],
      },
      {
        name: "Speakers",
        points: [
          { x: 29, y: 3.1 },
          { x: 49, y: 3.9 },
          { x: 79, y: 3.6 },
          { x: 99, y: 4.3 },
          { x: 159, y: 4.1 },
          { x: 219, y: 4.8 },
        ],
      },
    ],
  },
  heatmap: {
    title: "Busy hours",
    description: "Visits per hour",
    columns: ["9", "10", "11", "12", "13", "14", "15", "16", "17", "18"],
    rows: [
      { label: "Mon", values: [12, 24, 38, 46, 41, 30, 28, 22, 18, 9] },
      { label: "Tue", values: [14, 28, 42, 52, 44, 36, 30, 25, 16, 11] },
      { label: "Wed", values: [10, 22, 35, 48, 47, 33, 26, 21, 19, 12] },
      { label: "Thu", values: [16, 31, 45, 58, 51, 40, 35, 27, 20, 14] },
      { label: "Fri", values: [18, 34, 49, 61, 55, 38, 31, 20, 12, 6] },
    ],
  },
  heatmapValues: {
    title: "People who come back",
    description: "Share of each group, by month",
    showValues: true,
    format: { style: "percent" } as const,
    columns: ["1", "2", "3", "4"],
    rows: [
      { label: "Jan", values: [0.62, 0.48, 0.41, 0.38] },
      { label: "Feb", values: [0.65, 0.51, 0.44, null] },
      { label: "Mar", values: [0.71, 0.58, null, null] },
      { label: "Apr", values: [0.74, null, null, null] },
    ],
  },
  funnel: {
    title: "Checkout",
    description: "Last 30 days",
    data: [
      { label: "Cart", value: 4200 },
      { label: "Address", value: 2940 },
      { label: "Payment", value: 2310 },
      { label: "Order", value: 1890 },
    ],
  },
  gauge: {
    title: "Page speed",
    description: "Score out of 100",
    value: 84,
    zones: [
      { to: 50, tone: "danger" as const, label: "Slow" },
      { to: 80, tone: "warning" as const, label: "Fair" },
      { to: 100, tone: "success" as const, label: "Good" },
    ],
  },
  gaugePlain: { title: "Seats taken", value: 36, max: 50 },
  treemap: {
    title: "Spending",
    description: "This year, by category",
    format: usd,
    data: [
      { label: "Salaries", value: 48000 },
      { label: "Hosting", value: 21000 },
      { label: "Marketing", value: 17500 },
      { label: "Office", value: 12000 },
      { label: "Travel", value: 7400 },
      { label: "Tools", value: 6100 },
      { label: "Training", value: 3200 },
      { label: "Other", value: 1900 },
    ],
  },
  waterfall: {
    title: "Cash this quarter",
    format: usd,
    data: [
      { label: "Start", value: 24000, total: true },
      { label: "Sales", value: 18500 },
      { label: "Refunds", value: -2600 },
      { label: "Pay", value: -11200 },
      { label: "Ads", value: -4300 },
      { label: "End", total: true },
    ],
  },
  sankey: {
    title: "From visit to result",
    links: [
      { from: "Search", to: "Home", value: 420 },
      { from: "Search", to: "Pricing", value: 260 },
      { from: "Social", to: "Home", value: 310 },
      { from: "Email", to: "Pricing", value: 180 },
      { from: "Home", to: "Sign-up", value: 240 },
      { from: "Home", to: "Left", value: 490 },
      { from: "Pricing", to: "Sign-up", value: 270 },
      { from: "Pricing", to: "Left", value: 170 },
    ],
  },
  candlestick: {
    title: "Share price",
    description: "Two weeks in June",
    format: { style: "currency", currency: "USD" } as const,
    data: [
      { label: "2 Jun", open: 42.1, high: 43.4, low: 41.6, close: 43.0 },
      { label: "3 Jun", open: 43.0, high: 44.2, low: 42.7, close: 43.9 },
      { label: "4 Jun", open: 43.8, high: 44.0, low: 42.2, close: 42.6 },
      { label: "5 Jun", open: 42.6, high: 43.1, low: 41.2, close: 41.5 },
      { label: "6 Jun", open: 41.7, high: 43.6, low: 41.4, close: 43.3 },
      { label: "9 Jun", open: 43.4, high: 45.1, low: 43.2, close: 44.8 },
      { label: "10 Jun", open: 44.7, high: 46.0, low: 44.1, close: 45.7 },
      { label: "11 Jun", open: 45.6, high: 45.9, low: 44.0, close: 44.3 },
      { label: "12 Jun", open: 44.4, high: 46.4, low: 44.2, close: 46.1 },
      { label: "13 Jun", open: 46.0, high: 47.2, low: 45.5, close: 46.9 },
    ],
  },
  bullet: {
    title: "Goals this quarter",
    data: [
      { label: "New customers", value: 270, target: 250, max: 300, ranges: [150, 225] },
      { label: "Demos booked", value: 84, target: 110, max: 130, ranges: [60, 95] },
      { label: "Reviews", value: 46, target: 60, max: 80, ranges: [30, 55] },
    ],
  },
  box: {
    title: "Delivery time",
    description: "Days from order to door",
    data: [
      { label: "North", min: 1, q1: 2, median: 3, q3: 4, max: 6, outliers: [9] },
      { label: "East", min: 2, q1: 3, median: 5, q3: 6, max: 8 },
      { label: "South", min: 1, q1: 2, median: 2.5, q3: 3.5, max: 5, outliers: [7, 8] },
      { label: "West", min: 3, q1: 4, median: 6, q3: 8, max: 10 },
    ],
  },
};

export const charts = {
  "chart": () => (
    <Box gap={4}>
      <Chart title="Orders" series="This year" data={demo.area.data.map((d) => ({ label: d.label, value: d.values[0]! }))} />
      <Chart type="line" title="Orders" series="This year" data={demo.area.data.map((d) => ({ label: d.label, value: d.values[0]! }))} />
    </Box>
  ),
  "area-chart": () => (
    <Box gap={4}>
      <AreaChart {...demo.areaTwo} />
      <AreaChart {...demo.areaStacked} />
    </Box>
  ),
  "bar-chart": () => (
    <Box gap={4}>
      <BarChart {...demo.bar} />
      <BarChart {...demo.barStacked} showTable />
    </Box>
  ),
  "donut-chart": () => <DonutChart {...demo.donut} />,
  "sparkline": () => (
    <Box gap={4}>
      <Sparkline data={demo.sparkline} aria-label="Visitors, up 17%" />
      <Sparkline data={demo.sparklineDown} type="area" tone="danger" />
      <Sparkline data={demo.sparkline} type="bar" w={160} h={40} />
    </Box>
  ),
  "radar-chart": () => <RadarChart {...demo.radar} />,
  "radial-chart": () => <RadialChart {...demo.radial} />,
  "scatter-chart": () => <ScatterChart {...demo.scatter} />,
  "heatmap": () => (
    <Box gap={4}>
      <Heatmap {...demo.heatmap} />
      <Heatmap {...demo.heatmapValues} />
    </Box>
  ),
  "funnel-chart": () => <FunnelChart {...demo.funnel} />,
  "gauge-chart": () => (
    <Box gap={4}>
      <GaugeChart {...demo.gauge} />
      <GaugeChart {...demo.gaugePlain} />
    </Box>
  ),
  "treemap": () => <Treemap {...demo.treemap} />,
  "waterfall-chart": () => <WaterfallChart {...demo.waterfall} />,
  "sankey-chart": () => <SankeyChart {...demo.sankey} />,
  "candlestick-chart": () => <CandlestickChart {...demo.candlestick} />,
  "bullet-chart": () => <BulletChart {...demo.bullet} />,
  "box-plot": () => <BoxPlot {...demo.box} />,
};
