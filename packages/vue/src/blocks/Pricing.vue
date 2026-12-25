<script setup lang="ts">
import { CheckStrokeIcon } from "@liteds/icons-vue";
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

<template>
  <div class="w-full @container">
    <ul class="grid gap-4 @sm:grid-cols-3">
      <li v-for="plan in content.plans" :key="plan.name">
        <Card :class="cn('h-full gap-4', 'popular' in plan && plan.popular && 'border-2 border-primary')">
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-body font-semibold">{{ plan.name }}</h3>
            <Badge v-if="'popular' in plan && plan.popular">{{ content.popular }}</Badge>
          </div>
          <p>
            <span class="text-h3 font-semibold">{{ plan.price }}</span>
            <span v-if="plan.monthly" class="text-small text-fg-muted">{{ content.perMonth }}</span>
          </p>
          <p class="text-small text-fg-muted">{{ plan.text }}</p>
          <ul class="flex flex-1 flex-col gap-2">
            <li v-for="feature in plan.features" :key="feature" class="flex items-center gap-2 text-small">
              <CheckStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-success" />
              {{ feature }}
            </li>
          </ul>
          <Button :variant="'popular' in plan && plan.popular ? 'primary' : 'secondary'" class="w-full">{{ plan.action }}</Button>
        </Card>
      </li>
    </ul>
  </div>
</template>
