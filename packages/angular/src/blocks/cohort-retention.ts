import { Component, signal } from "@angular/core";
import { AreaChart } from "@/components/ui/area-chart";
import { Heatmap } from "@/components/ui/heatmap";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** Example content: replace it with your own. */
const content = {
  title: "Do people come back?",
  lead: "Everyone who signed up in a month is one group. Each column is one month later.",
  unit: "Show as",
  units: { share: "Share", people: "People" },
  table: "Groups by sign-up month",
  tableNote: "Months after sign-up",
  average: "Average of all groups",
  averageNote: "How many are still here after each month",
  month: (n: number) => `Month ${n}`,
  groups: [
    { label: "Jul", people: 412, back: [251, 198, 169, 152, 144] },
    { label: "Aug", people: 460, back: [290, 226, 198, 179] },
    { label: "Sep", people: 438, back: [289, 237, 205] },
    { label: "Oct", people: 521, back: [359, 297] },
    { label: "Nov", people: 604, back: [441] },
  ],
} as const;

const MONTHS = [1, 2, 3, 4, 5];

/** The average weighs every group by its people, and leaves out the groups that are not that old yet. */
const AVERAGE = MONTHS.map((_, i) => {
  const old = content.groups.filter((group) => group.back.length > i);
  return old.reduce((total, group) => total + (group.back[i] ?? 0), 0) / old.reduce((total, group) => total + group.people, 0);
});

/** How many people of every sign-up month are still here later, as a share or as people, with the average curve. */
@Component({
  selector: "app-cohort-retention",
  imports: [AreaChart, Heatmap, ToggleGroup, ToggleGroupItem],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-240 flex-col gap-4 @container">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div class="max-w-110">
          <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
          <p class="text-small text-fg-muted">{{ content.lead }}</p>
        </div>
        <div
          liteToggleGroup
          type="single"
          size="sm"
          [aria-label]="content.unit"
          [value]="unit()"
          (valueChange)="$event ? unit.set($any($event)) : null"
        >
          @for (item of Object.entries(content.units); track item[0]) {
            @let id = item[0]; @let label = item[1];
            <button liteToggleGroupItem [value]="id">{{ label }}</button>
          }
        </div>
      </div>
      <div class="grid items-start gap-4 @md:grid-cols-[3fr_2fr]">
        <figure
          liteHeatmap
          class="max-w-none"
          [title]="content.table"
          [description]="content.tableNote"
          showValues
          [format]="unit() === 'share' ? { style: 'percent' } : {}"
          [columns]="MONTHS.map(String)"
          [rows]="content.groups.map((group) => ({ label: group.label + ' · ' + group.people, values: MONTHS.map((_, i) => run(_, i, group)) }))"
        ></figure>
        <figure
          liteAreaChart
          class="max-w-none"
          [title]="content.average"
          [description]="content.averageNote"
          [format]="{ style: 'percent' }"
          [series]="[content.average]"
          [data]="[1, ...AVERAGE].map((value, i) => ({ label: content.month(i), values: [value] }))"
          [height]="152"
        ></figure>
      </div>
    </div>
  `,
})
export class CohortRetention {
  protected readonly unit = signal("share");
  protected run(_: any, i: any, group: any) {
    const back = group.back[i];
    return back === undefined ? null : this.unit() === "share" ? back / group.people : back;
  }
  protected readonly content = content;
  protected readonly Object = Object;
  protected readonly MONTHS = MONTHS;
  protected readonly String = String;
  protected readonly AVERAGE = AVERAGE;
}
