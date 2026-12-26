import { Component } from "@angular/core";
import { checkStrokeIcon } from "@liteds/icons-angular";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  popular: "Popular",
  perMonth: "/ month",
  plans: [
    {
      name: "Starter",
      price: "$0",
      monthly: true,
      text: "For personal projects",
      features: ["All components", "Figma kits", "Community support"],
      action: "Start free",
    },
    {
      name: "Team",
      price: "$12",
      monthly: true,
      text: "For growing teams",
      features: ["Everything in Starter", "Shared themes", "Priority support"],
      action: "Start trial",
      popular: true,
    },
    {
      name: "Enterprise",
      price: "Custom",
      monthly: false,
      text: "For large companies",
      features: ["Everything in Team", "Custom tokens", "Onboarding help"],
      action: "Contact us",
    },
  ],
} as const;

@Component({
  selector: "app-pricing",
  imports: [Badge, Button, Card, Icon],
  host: { class: "contents" },
  template: `
    <div class="w-full @container">
      <ul class="grid gap-4 @sm:grid-cols-3">
        @for (plan of content.plans; track plan.name) {
          <li>
            <div liteCard [class]="cn('h-full gap-4', 'popular' in plan &amp;&amp; plan.popular &amp;&amp; 'border-2 border-primary')">
              <div class="flex items-center justify-between gap-2">
                <h3 class="text-body font-semibold">{{ plan.name }}</h3>
                @if ("popular" in plan && plan.popular) {
                  <span liteBadge>{{ content.popular }}</span>
                }
              </div>
              <p>
                <span class="text-h3 font-semibold">{{ plan.price }}</span>
                @if (plan.monthly) {
                  <span class="text-small text-fg-muted">{{ content.perMonth }}</span>
                }
              </p>
              <p class="text-small text-fg-muted">{{ plan.text }}</p>
              <ul class="flex flex-1 flex-col gap-2">
                @for (feature of plan.features; track feature) {
                  <li class="flex items-center gap-2 text-small">
                    <svg [liteIcon]="checkStrokeIcon" class="size-4 shrink-0 text-success"></svg>&ngsp;{{ feature }}
                  </li>
                }
              </ul>
              <button liteButton [variant]="'popular' in plan &amp;&amp; plan.popular ? 'primary' : 'secondary'" class="w-full">
                {{ plan.action }}
              </button>
            </div>
          </li>
        }
      </ul>
    </div>
  `,
})
export class Pricing {
  protected readonly content = content;
  protected readonly cn = cn;
  protected readonly checkStrokeIcon = checkStrokeIcon;
}
