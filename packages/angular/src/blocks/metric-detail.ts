import { Component, signal } from "@angular/core";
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
@Component({
  selector: "app-metric-detail",
  imports: [AreaChart, Badge, Card, PageHeader, PageHeaderBack, Progress, Tabs, TabsContent, TabsList, TabsTrigger],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-220 flex-col gap-4 @container">
      <header litePageHeader as="h2" [title]="content.title" [description]="content.about" [nav]="navContent">
        <ng-template #navContent>
          <a litePageHeaderBack href="#">{{ content.back }}</a>
        </ng-template>
      </header>
      <p class="flex flex-wrap items-center gap-3">
        <span class="text-h2 font-semibold">{{ content.value }}</span>
        <span liteBadge variant="success">{{ content.change }}</span>
      </p>
      <figure
        liteAreaChart
        class="max-w-none"
        [title]="content.chart"
        [series]="[content.actual, content.target]"
        [format]="{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }"
        [height]="220"
        [data]="MONTHS.map((label, i) => ({ label: label, values: [REVENUE[i], TARGET[i]] }))"
      ></figure>
      <div class="grid gap-4 @md:grid-cols-2">
        <div liteCard>
          <h3 class="text-small font-semibold">{{ content.split }}</h3>
          <div liteTabs [(value)]="split">
            <div liteTabsList variant="pill" [aria-label]="content.split">
              @for (item of Object.entries(content.splits); track item[0]) {
                @let id = item[0]; @let one = item[1];
                <button liteTabsTrigger [value]="id">{{ one.label }}</button>
              }
            </div>
            @for (item of Object.entries(content.splits); track item[0]) {
              @let id = item[0]; @let one = item[1];
              <div liteTabsContent [value]="id">
                <ul class="flex flex-col gap-4">
                  @for (entry of one.rows; track entry[0]) {
                    @let label = entry[0]; @let value = entry[1];
                    <li class="flex flex-col gap-1.5">
                      <span class="flex justify-between gap-3 text-small">
                        <span>{{ label }}</span>
                        <span class="text-fg-muted tabular-nums">{{ money.format(value) }} · {{ share.format(value / TOTAL) }}</span>
                      </span>
                      <div liteProgress aria-hidden="true" [value]="(value / TOTAL) * 100"></div>
                    </li>
                  }
                </ul>
              </div>
            }
          </div>
        </div>
        <div liteCard>
          <h3 class="text-small font-semibold">{{ content.changes }}</h3>
          <dl class="flex flex-col text-small">
            @for (reason of content.reasons; track reason.label) {
              <div class="flex justify-between gap-3 border-b border-line py-2.5 first:pt-0">
                <dt class="text-fg-muted">{{ reason.label }}</dt>
                <dd class="font-medium tabular-nums">{{ signed.format(reason.value) }}</dd>
              </div>
            }
            <div class="flex justify-between gap-3 pt-2.5 font-semibold">
              <dt>{{ content.sum }}</dt>
              <dd class="tabular-nums">{{ signed.format(content.reasons.reduce((total, reason) => total + reason.value, 0)) }}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  `,
})
export class MetricDetail {
  protected readonly split = signal<string>("plan");
  protected readonly content = content;
  protected readonly MONTHS = MONTHS;
  protected readonly REVENUE = REVENUE;
  protected readonly TARGET = TARGET;
  protected readonly Object = Object;
  protected readonly money = money;
  protected readonly share = share;
  protected readonly TOTAL = TOTAL;
  protected readonly signed = signed;
}
