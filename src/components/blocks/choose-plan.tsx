import { CheckStrokeIcon } from "@liteds/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/cn";

/** Example content: replace it with your own. */
const content = {
  title: "Choose a plan",
  lead: "Start free and change it whenever you like.",
  recommended: "Recommended",
  perMonth: "/ month",
  plans: [
    { name: "Free", price: "$0", features: ["3 files", "Personal library", "Community help"], action: "Start free", recommended: false },
    { name: "Team", price: "$12", features: ["Unlimited files", "Shared libraries", "Priority help"], action: "Choose Team", recommended: true },
  ],
} as const;

/** Two plans side by side during setup, with one marked as recommended and a short list to compare. */
export function ChoosePlan() {
  return (
    <div className="w-full max-w-160 @container">
      <div className="flex flex-col gap-1 text-center">
        <h2 className="text-h4 font-semibold">{content.title}</h2>
        <p className="text-small text-fg-muted">{content.lead}</p>
      </div>
      <ul className="mt-6 grid gap-4 @min-[30rem]:grid-cols-2">
        {content.plans.map((plan) => (
          <li key={plan.name}>
            <Card className={cn("h-full gap-4", plan.recommended && "border-primary ring-1 ring-primary")}>
              <div className="flex min-h-6 items-center justify-between gap-2">
                <h3 className="text-body font-semibold">{plan.name}</h3>
                {plan.recommended && <Badge>{content.recommended}</Badge>}
              </div>
              <p>
                <span className="text-h3 font-semibold">{plan.price}</span>
                <span className="text-small text-fg-muted"> {content.perMonth}</span>
              </p>
              <Separator />
              <ul className="flex flex-1 flex-col gap-2">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-small">
                    <CheckStrokeIcon aria-hidden="true" className="size-4 shrink-0 text-success" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button variant={plan.recommended ? "primary" : "secondary"} className="w-full">
                {plan.action}
              </Button>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
