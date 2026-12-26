<script lang="ts">
  import { CheckStrokeIcon } from "@liteds/icons-svelte";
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
      {
        name: "Team",
        price: "$12",
        features: ["Unlimited files", "Shared libraries", "Priority help"],
        action: "Choose Team",
        recommended: true,
      },
    ],
  } as const;

  /** Two plans side by side during setup, with one marked as recommended and a short list to compare. */
</script>

<div class="w-full max-w-160 @container">
  <div class="flex flex-col gap-1 text-center">
    <h2 class="text-h4 font-semibold">{content.title}</h2>
    <p class="text-small text-fg-muted">{content.lead}</p>
  </div>
  <ul class="mt-6 grid gap-4 @min-[30rem]:grid-cols-2">
    {#each content.plans as plan (plan.name)}
      <li>
        <Card class={cn("h-full gap-4", plan.recommended && "border-primary ring-1 ring-primary")}>
          <div class="flex min-h-6 items-center justify-between gap-2">
            <h3 class="text-body font-semibold">{plan.name}</h3>
            {#if plan.recommended}
              <Badge>
                {content.recommended}
              </Badge>
            {/if}
          </div>
          <p>
            <span class="text-h3 font-semibold">{plan.price}</span><span class="text-small text-fg-muted">{" "}{content.perMonth}</span>
          </p>
          <Separator />
          <ul class="flex flex-1 flex-col gap-2">
            {#each plan.features as feature (feature)}
              <li class="flex items-center gap-2 text-small">
                <CheckStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-success" />
                {feature}
              </li>
            {/each}
          </ul>
          <Button variant={plan.recommended ? "primary" : "secondary"} class="w-full">
            {plan.action}
          </Button>
        </Card>
      </li>
    {/each}
  </ul>
</div>
