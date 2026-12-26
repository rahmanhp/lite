import { Component, computed, signal } from "@angular/core";
import { AreaChart } from "@/components/ui/area-chart";
import { Card } from "@/components/ui/card";
import { DonutChart } from "@/components/ui/donut-chart";
import { Sparkline } from "@/components/ui/sparkline";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/cn";
import { keys } from "@/lib/reactive";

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
@Component({
  selector: "app-analytics-dashboard",
  imports: [AreaChart, Card, DonutChart, Sparkline, ToggleGroup, ToggleGroupItem],
  host: { class: "contents" },
  template: `
    <div class="w-full max-w-280 @container">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
        <div
          liteToggleGroup
          type="single"
          size="sm"
          [aria-label]="content.period"
          [value]="period()"
          (valueChange)="$event ? period.set($any($event)) : null"
        >
          @for (id of keys(content.periods); track id) {
            <button liteToggleGroupItem [value]="id">{{ content.periods[id] }}</button>
          }
        </div>
      </div>
      <dl class="mt-4 grid grid-cols-2 gap-4 @md:grid-cols-4">
        @for (id of keys(content.stats); track id) {
          <div liteCard class="gap-1 p-4">
            <dt class="text-caption text-fg-muted">{{ content.stats[id] }}</dt>
            <dd class="flex flex-col gap-2">
              <span class="text-h5 font-semibold">{{ data().stats[id].value }}</span>
              <span class="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                <span [class]="cn('text-caption font-medium', data().stats[id].good ? 'text-success' : 'text-danger')"
                  >{{ percent.format(data().stats[id].change) }}<span class="sr-only">{{ content.compared }}</span>
                </span>
                <span liteSparkline [data]="data().stats[id].trend" tone="muted" class="w-14"></span>
              </span>
            </dd>
          </div>
        }
      </dl>
      <figure
        liteAreaChart
        class="mt-4 max-w-none"
        [title]="content.chart"
        [description]="content.periods[period()]"
        [series]="content.series"
        [data]="data().labels.map((label, i) => ({ label: label, values: [data().now[i], data().before[i]] }))"
      ></figure>
      <div class="mt-4 grid gap-4 @md:grid-cols-2">
        <figure
          liteDonutChart
          class="max-w-none"
          [title]="content.sources"
          [centerLabel]="content.visits"
          [data]="data().sources.map(from)"
        ></figure>
        <div liteCard>
          <h3 class="text-small font-semibold">{{ content.pages }}</h3>
          <ol class="flex flex-col gap-4">
            @for (item of data().pages; track item[0]) {
              @let page = item[0]; @let views = item[1];
              <li class="flex flex-col gap-1.5">
                <span class="flex justify-between gap-3 text-small">
                  <span class="truncate">{{ page }}</span>
                  <span class="shrink-0 text-fg-muted tabular-nums">{{ content.views(number.format(views)) }}</span>
                </span>
                <span aria-hidden="true" class="h-1.5 rounded-full bg-muted">
                  <span class="block h-full rounded-full bg-primary" [style]="{ width: (views / data().pages[0][1]) * 100 + '%' }"></span>
                </span>
              </li>
            }
          </ol>
        </div>
      </div>
    </div>
  `,
})
export class AnalyticsDashboard {
  protected readonly period = signal<Period>("month");
  protected readonly data = computed(() => DATA[this.period()]);
  protected readonly from = ([label, value]: [string, number]) => ({ label, value });
  protected readonly keys = keys;
  protected readonly content = content;
  protected readonly cn = cn;
  protected readonly percent = percent;
  protected readonly number = number;
}
