import { CheckStrokeIcon } from "@liteds/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";

/** Example content: replace it with your own. */
const content = {
  popular: "Popular",
  perMonth: "/ month",
  plans: [
    { name: "Starter", price: "$0", monthly: true, text: "For personal projects", features: ["All components", "Figma kits", "Community support"], action: "Start free" },
    { name: "Team", price: "$12", monthly: true, text: "For growing teams", features: ["Everything in Starter", "Shared themes", "Priority support"], action: "Start trial", popular: true },
    { name: "Enterprise", price: "Custom", monthly: false, text: "For large companies", features: ["Everything in Team", "Custom tokens", "Onboarding help"], action: "Contact us" },
  ],
} as const;

/** Three plans with the same structure, the popular one highlighted. */
export function Pricing() {
  return (
    <div className="w-full @container">
      <ul className="grid gap-4 @sm:grid-cols-3">
        {content.plans.map((plan) => {
          const popular = "popular" in plan && plan.popular;
          return (
            <li key={plan.name}>
              <Card className={cn("h-full gap-4", popular && "border-2 border-primary")}>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-body font-semibold">{plan.name}</h3>
                  {popular && <Badge>{content.popular}</Badge>}
                </div>
                <p>
                  <span className="text-h3 font-semibold">{plan.price}</span>
                  {plan.monthly && <span className="text-small text-fg-muted"> {content.perMonth}</span>}
                </p>
                <p className="text-small text-fg-muted">{plan.text}</p>
                <ul className="flex flex-1 flex-col gap-2">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-small">
                      <CheckStrokeIcon aria-hidden="true" className="size-4 shrink-0 text-success" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button variant={popular ? "primary" : "secondary"} className="w-full">
                  {plan.action}
                </Button>
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
