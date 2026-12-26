/** @jsxImportSource preact */
import { useState } from "preact/compat";
import { BarChart } from "@/components/ui/bar-chart/preact";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { Label } from "@/components/ui/label/preact";
import { Switch } from "@/components/ui/switch/preact";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table/preact";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group/preact";
import { UsageMeter } from "@/components/ui/usage-meter/preact";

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
export function AiUsage() {
  const [group, setGroup] = useState<keyof typeof ROWS>("agent");
  const [stop, setStop] = useState(true);
  return (
    <div className="flex w-full max-w-240 flex-col gap-4 @container">
      <div>
        <h2 className="text-h4 font-semibold">{content.title}</h2>
        <p className="text-small text-fg-muted">{content.lead}</p>
      </div>
      <Card>
        <UsageMeter
          label={content.budget}
          used={TOTAL}
          limit={200}
          format={(value) => money.format(value)}
          note={content.note}
          action={
            <Button size="sm" variant="secondary">
              {content.change}
            </Button>
          }
        />
        <div className="flex items-center justify-between gap-4 border-t border-line pt-4">
          <div>
            <Label htmlFor="ai-usage-stop">{content.stop}</Label>
            <p id="ai-usage-stop-text" className="text-caption text-fg-muted">
              {content.stopText}
            </p>
          </div>
          <Switch id="ai-usage-stop" aria-describedby="ai-usage-stop-text" checked={stop} onCheckedChange={setStop} />
        </div>
      </Card>
      <BarChart
        className="max-w-none"
        title={content.chart}
        description={content.chartNote}
        layout="stacked"
        series={[...content.models]}
        format={{ style: "currency", currency: "USD" }}
        data={content.weeks.map((label, i) => ({ label, values: SPEND[i] }))}
      />
      <ToggleGroup type="single" size="sm" aria-label={content.group} value={group} onValueChange={(value) => value && setGroup(value as keyof typeof ROWS)} className="self-start">
        {Object.entries(content.groups).map(([id, label]) => (
          <ToggleGroupItem key={id} value={id}>
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{content.name}</TableHead>
            <TableHead className="hidden text-right @min-[34rem]:table-cell">{content.runs}</TableHead>
            <TableHead className="text-right">{content.tokens}</TableHead>
            <TableHead className="text-right">{content.cost}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ROWS[group].map((row) => (
            <TableRow key={row.name}>
              <TableCell className="font-medium">{row.name}</TableCell>
              <TableCell className="hidden text-right tabular-nums @min-[34rem]:table-cell">{row.runs.toLocaleString("en-US")}</TableCell>
              <TableCell className="text-right text-fg-muted tabular-nums">{short.format(row.tokens)}</TableCell>
              <TableCell className="text-right tabular-nums">{money.format(row.cost)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
