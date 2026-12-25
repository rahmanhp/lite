<script setup lang="ts">
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { UsageMeter } from "@/components/ui/usage-meter";

/** Example content: replace it with your own. */
const content = {
  plan: "Team",
  current: "Your plan",
  price: "$96 a month",
  detail: "8 people, $12 each. Next payment on 12 January 2027.",
  change: "Change plan",
  cancel: "Cancel plan",
  usage: "Used this month",
  usageNote: "The counts start again on 1 January.",
  storage: {
    label: "Storage",
    used: 212,
    limit: 500,
    parts: [
      { label: "Files", value: 148 },
      { label: "Backups", value: 64 },
    ],
  },
  seats: { label: "People", used: 8, limit: 10, note: "Two more people fit in this plan.", action: "Invite" },
  exports: { label: "Exports", used: 100, limit: 100, note: "Exports are used up until 1 January.", action: "Get more" },
  next: "Business gives you more room",
  nextText: "2 TB of storage, no limit on exports and single sign-on, for $18 per person.",
  compare: "Compare plans",
};

/** The plan, its price and the next payment, with everything that has a limit under it. */
</script>

<template>
  <div class="flex w-full max-w-200 flex-col gap-4 @container">
    <Card class="flex-row flex-wrap items-start justify-between gap-4">
      <div>
        <p class="flex items-center gap-2">
          <span class="text-h4 font-semibold">{{ content.plan }}</span>
          <Badge>{{ content.current }}</Badge>
        </p>
        <p class="mt-1 text-body font-medium">{{ content.price }}</p>
        <p class="text-small text-fg-muted">{{ content.detail }}</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <Button variant="secondary">{{ content.change }}</Button>
        <Button variant="ghost">{{ content.cancel }}</Button>
      </div>
    </Card>
    <Card class="gap-6">
      <div>
        <h2 class="text-body font-semibold">{{ content.usage }}</h2>
        <p class="text-small text-fg-muted">{{ content.usageNote }}</p>
      </div>
      <UsageMeter
        :label="content.storage.label"
        :used="content.storage.used"
        :limit="content.storage.limit"
        :format="(value) => `${value} GB`"
        :parts="content.storage.parts"
      />
      <UsageMeter
        v-for="item in [content.seats, content.exports]"
        :key="item.label"
        :label="item.label"
        :used="item.used"
        :limit="item.limit"
        :note="item.note"
      >
        <template #action>
          <Button size="sm" variant="secondary">{{ item.action }}</Button>
        </template>
      </UsageMeter>
    </Card>
    <div class="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-primary-subtle p-5">
      <div class="min-w-0 flex-1 basis-65">
        <h2 class="text-body font-semibold">{{ content.next }}</h2>
        <p class="text-small text-fg-muted">{{ content.nextText }}</p>
      </div>
      <Button>{{ content.compare }}</Button>
    </div>
  </div>
</template>
