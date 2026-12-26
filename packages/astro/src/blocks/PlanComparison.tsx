/** @jsxImportSource preact */
import { useState } from "preact/compat";
import { Badge } from "@/components/ui/badge/preact";
import { Button } from "@/components/ui/button/preact";
import { ComparisonTable } from "@/components/ui/comparison-table/preact";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group/preact";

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
export function PlanComparison() {
  const [pay, setPay] = useState<Pay>("year");
  return (
    <section className="flex w-full max-w-240 flex-col gap-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <h2 className="text-h3 font-semibold text-balance">{content.title}</h2>
        <p className="text-body text-fg-muted">{content.lead}</p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
          <ToggleGroup type="single" aria-label={content.pay} value={pay} onValueChange={(value) => value && setPay(value as Pay)}>
            {Object.entries(content.pays).map(([id, label]) => (
              <ToggleGroupItem key={id} value={id}>
                {label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Badge variant="success">{content.save}</Badge>
        </div>
      </div>
      <ComparisonTable
        caption={content.table}
        columns={content.plans.map((plan) => ({
          id: plan.id,
          name: plan.name,
          detail: plan[pay] === 0 ? content.free : content.price(plan[pay]),
          badge: plan.popular ? content.popular : undefined,
          action: (
            <Button size="sm" variant={plan.popular ? "primary" : "secondary"} aria-label={`${content.choose} ${plan.name}`}>
              {content.choose}
            </Button>
          ),
        }))}
        groups={content.groups}
      />
    </section>
  );
}
