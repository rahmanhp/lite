import { Component, signal } from "@angular/core";
import { Badge } from "@/components/ui/badge";
import { ComparisonTable } from "@/components/ui/comparison-table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Button } from "@/components/ui/button";

/** Example content: replace it with your own. */
const content = {
  title: "Compare every detail",
  lead: "All plans start with 14 days for free. No card needed.",
  pay: "Pay",
  pays: { month: "Monthly", year: "Yearly" },
  save: "2 months free",
  table: "What each plan has",
  choose: "Choose",
  popular: "Popular",
  free: "Free for ever",
  price: (price: number) => `$${price} a month each`,
  plans: [
    { id: "starter", name: "Starter", month: 0, year: 0 },
    { id: "team", name: "Team", month: 12, year: 10, popular: true },
    { id: "business", name: "Business", month: 18, year: 15 },
  ],
  groups: [
    {
      title: "Work",
      rows: [
        { label: "Projects", values: { starter: "3", team: "No limit", business: "No limit" } },
        { label: "Storage", detail: "For each person", values: { starter: "2 GB", team: "100 GB", business: "1 TB" } },
        { label: "Guests", values: { starter: false, team: true, business: true } },
      ],
    },
    {
      title: "Safety",
      rows: [
        { label: "Two-step sign-in", values: { starter: true, team: true, business: true } },
        { label: "Single sign-on", values: { starter: false, team: false, business: true } },
        { label: "Older versions", values: { starter: "7 days", team: "90 days", business: "No limit" } },
      ],
    },
    {
      title: "Help",
      rows: [
        { label: "Email", detail: "Answer time", values: { starter: "2 days", team: "8 hours", business: "1 hour" } },
        { label: "Phone", values: { starter: false, team: false, business: true } },
      ],
    },
  ],
};

type Pay = "month" | "year";

/** Plans side by side, line by line, for people who want to be sure. The price follows how they pay. */
@Component({
  selector: "app-plan-comparison",
  imports: [Button, Badge, ComparisonTable, ToggleGroup, ToggleGroupItem],
  host: { class: "contents" },
  template: `
    <section class="flex w-full max-w-240 flex-col gap-6">
      <div class="flex flex-col items-center gap-2 text-center">
        <h2 class="text-h3 font-semibold text-balance">{{ content.title }}</h2>
        <p class="text-body text-fg-muted">{{ content.lead }}</p>
        <div class="mt-2 flex flex-wrap items-center justify-center gap-2">
          <div
            liteToggleGroup
            type="single"
            [aria-label]="content.pay"
            [value]="pay()"
            (valueChange)="$event ? pay.set($any($event)) : null"
          >
            @for (item of Object.entries(content.pays); track item[0]) {
              @let id = item[0]; @let label = item[1];
              <button liteToggleGroupItem [value]="id">{{ label }}</button>
            }
          </div>
          <span liteBadge variant="success">{{ content.save }}</span>
        </div>
      </div>
      <div
        liteComparisonTable
        [caption]="content.table"
        [columns]="content.plans.map((plan) => ({ id: plan.id, name: plan.name, detail: plan[pay()] === 0 ? content.free : content.price(plan[pay()]), badge: plan.popular ? content.popular : undefined, action: { template: action, context: { plan } } }))"
        [groups]="content.groups"
      ></div>
      <ng-template #action let-plan="plan">
        <button liteButton size="sm" [variant]="plan.popular ? 'primary' : 'secondary'" [aria-label]="content.choose + ' ' + plan.name">
          {{ content.choose }}
        </button>
      </ng-template>
    </section>
  `,
})
export class PlanComparison {
  protected readonly pay = signal<Pay>("year");
  protected readonly content = content;
  protected readonly Object = Object;
}
