import { Component, signal } from "@angular/core";
import { BarChart } from "@/components/ui/bar-chart";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { UsageMeter } from "@/components/ui/usage-meter";

/** Example content: replace it with your own. */
const content = {
  title: "AI usage and spend",
  lead: "December, until today",
  budget: "Budget for this month",
  note: "Starts again on 1 January",
  change: "Change budget",
  stop: "Stop agents at the budget",
  stopText: "People can still use the chat.",
  chart: "Spend per week",
  chartNote: "By the first day of the week",
  models: ["Large", "Fast", "Pictures"],
  weeks: ["1 Dec", "8 Dec", "15 Dec", "22 Dec"],
  group: "Group by",
  groups: { agent: "Agent", person: "Person" },
  name: "Name",
  runs: "Runs",
  tokens: "Tokens",
  cost: "Cost",
} as const;

const SPEND = [
  [24.1, 6.4, 3.2],
  [31.6, 7.9, 2.4],
  [38.2, 9.1, 6.8],
  [21.5, 5.2, 3.6],
];

const TOTAL = SPEND.flat().reduce((total, amount) => total + amount, 0);

const ROWS = {
  agent: [
    { name: "Support replies", runs: 1840, tokens: 9_200_000, cost: 78.4 },
    { name: "Weekly research", runs: 62, tokens: 4_100_000, cost: 49.3 },
    { name: "Code review", runs: 214, tokens: 2_600_000, cost: 21.1 },
    { name: "Picture studio", runs: 97, tokens: 310_000, cost: 11.2 },
  ],
  person: [
    { name: "Dina Kusuma", runs: 1210, tokens: 7_400_000, cost: 71.6 },
    { name: "Bima Surya", runs: 698, tokens: 5_900_000, cost: 58.7 },
    { name: "Nadia Lestari", runs: 305, tokens: 2_910_000, cost: 29.7 },
  ],
};

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const short = new Intl.NumberFormat("en-US", { notation: "compact" });

/** What the AI costs this month: the budget, the weeks by model, and who or what uses the most. */
@Component({
  selector: "app-ai-usage",
  imports: [
    BarChart,
    Button,
    Card,
    Label,
    Switch,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
    ToggleGroup,
    ToggleGroupItem,
    UsageMeter,
  ],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-240 flex-col gap-4 @container">
      <div>
        <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.lead }}</p>
      </div>
      <div liteCard>
        <div
          liteUsageMeter
          [label]="content.budget"
          [used]="TOTAL"
          [limit]="200"
          [format]="(value) => money.format(value)"
          [note]="content.note"
          [action]="actionContent"
        >
          <ng-template #actionContent>
            <button liteButton size="sm" variant="secondary">{{ content.change }}</button>
          </ng-template>
        </div>
        <div class="flex items-center justify-between gap-4 border-t border-line pt-4">
          <div>
            <label liteLabel for="ai-usage-stop">{{ content.stop }}</label>
            <p id="ai-usage-stop-text" class="text-caption text-fg-muted">{{ content.stopText }}</p>
          </div>
          <button liteSwitch [(checked)]="stop" id="ai-usage-stop" aria-describedby="ai-usage-stop-text"></button>
        </div>
      </div>
      <figure
        liteBarChart
        class="max-w-none"
        [title]="content.chart"
        [description]="content.chartNote"
        layout="stacked"
        [series]="[...content.models]"
        [format]="{ style: 'currency', currency: 'USD' }"
        [data]="content.weeks.map((label, i) => ({ label: label, values: SPEND[i] }))"
      ></figure>
      <div
        liteToggleGroup
        type="single"
        size="sm"
        [aria-label]="content.group"
        [value]="group()"
        (valueChange)="$event ? group.set($any($event)) : null"
        class="self-start"
      >
        @for (item of Object.entries(content.groups); track item[0]) {
          @let id = item[0]; @let label = item[1];
          <button liteToggleGroupItem [value]="id">{{ label }}</button>
        }
      </div>
      <div liteTable>
        <thead liteTableHeader>
          <tr liteTableRow>
            <th liteTableHead>{{ content.name }}</th>
            <th liteTableHead class="hidden text-right @min-[34rem]:table-cell">{{ content.runs }}</th>
            <th liteTableHead class="text-right">{{ content.tokens }}</th>
            <th liteTableHead class="text-right">{{ content.cost }}</th>
          </tr>
        </thead>
        <tbody liteTableBody>
          @for (row of ROWS[group()]; track row.name) {
            <tr liteTableRow>
              <td liteTableCell class="font-medium">{{ row.name }}</td>
              <td liteTableCell class="hidden text-right tabular-nums @min-[34rem]:table-cell">{{ row.runs.toLocaleString("en-US") }}</td>
              <td liteTableCell class="text-right text-fg-muted tabular-nums">{{ short.format(row.tokens) }}</td>
              <td liteTableCell class="text-right tabular-nums">{{ money.format(row.cost) }}</td>
            </tr>
          }
        </tbody>
      </div>
    </div>
  `,
})
export class AiUsage {
  protected readonly group = signal<keyof typeof ROWS>("agent");
  protected readonly stop = signal(true);
  protected readonly content = content;
  protected readonly TOTAL = TOTAL;
  protected readonly money = money;
  protected readonly SPEND = SPEND;
  protected readonly Object = Object;
  protected readonly ROWS = ROWS;
  protected readonly short = short;
}
