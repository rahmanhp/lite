<script lang="ts">
  import { CheckStrokeIcon } from "@liteds/icons-svelte";
  import { Badge } from "@/components/ui/badge";
  import { Button } from "@/components/ui/button";
  import { Card } from "@/components/ui/card";
  import { cn } from "@/lib/cn";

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

  /** Three plans with the same structure, the popular one highlighted. */
</script>

<div class="w-full @container">
  <ul class="grid gap-4 @sm:grid-cols-3">
    {#each content.plans as plan (plan.name)}
      {@const popular = "popular" in plan && plan.popular}
      <li>
        <Card class={cn("h-full gap-4", popular && "border-2 border-primary")}>
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-body font-semibold">{plan.name}</h3>
            {#if popular}
              <Badge>
                {content.popular}
              </Badge>
            {/if}
          </div>
          <p>
            <span class="text-h3 font-semibold">{plan.price}</span>{#if plan.monthly}
              <span class="text-small text-fg-muted">{" "}{content.perMonth}</span>
            {/if}
          </p>
          <p class="text-small text-fg-muted">{plan.text}</p>
          <ul class="flex flex-1 flex-col gap-2">
            {#each plan.features as feature (feature)}
              <li class="flex items-center gap-2 text-small">
                <CheckStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-success" />
                {feature}
              </li>
            {/each}
          </ul>
          <Button variant={popular ? "primary" : "secondary"} class="w-full">
            {plan.action}
          </Button>
        </Card>
      </li>
    {/each}
  </ul>
</div>
